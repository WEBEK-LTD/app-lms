import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';

import '../../../core/api/models/models.dart';
import '../../../core/l10n/l10n.dart';
import '../../../core/theme/app_icons.dart';
import '../../../core/theme/palette.dart';
import '../../../core/widgets/buttons.dart';
import '../../../core/widgets/common.dart';
import '../data/realty_api.dart';
import '../realty_paths.dart';
import '../widgets/realty_widgets.dart';

/// 310 The homes a person kept, and two or three of them side by side.
class RealtySavedScreen extends ConsumerStatefulWidget {
  const RealtySavedScreen({super.key});

  @override
  ConsumerState<RealtySavedScreen> createState() => _RealtySavedScreenState();
}

class _RealtySavedScreenState extends ConsumerState<RealtySavedScreen> {
  /// Null: just the list; else the homes chosen to compare.
  List<int>? _chosen;

  @override
  Widget build(BuildContext context) {
    final p = context.palette;
    final l10n = context.l10n;
    final saved = ref.watch(realtySavedProvider);
    final hearts = ref.watch(realtyHeartsProvider);
    final units = [
      for (final u in saved.value ?? const <RealtyUnit>[])
        if (hearts[u.id] ?? true) u,
    ];
    final chosen = _chosen;
    if (saved is AsyncError && units.isEmpty) {
      return Scaffold(
        body: ErrorView(
          error: saved.error!,
          onRetry: () => ref.invalidate(realtySavedProvider),
        ),
      );
    }
    if (saved.isLoading && !saved.hasValue) {
      return const Scaffold(body: LoadingView());
    }
    if (units.isEmpty) {
      final signedOut = saved.value == null;
      return Scaffold(
        body: MessageView(
          icon: AppIcons.favorite,
          title: l10n.realtySavedEmpty,
          message: l10n.realtySavedEmptyText,
          actionLabel: signedOut ? l10n.signIn : l10n.realtyTabHome,
          onAction: () => signedOut
              ? realtySignIn(context, RealtyPaths.saved)
              : context.go(RealtyPaths.home),
        ),
      );
    }
    return Scaffold(
      body: Stack(
        children: [
          ClockVeil(
            after: 8,
            child: RefreshIndicator(
              onRefresh: () => ref.refresh(realtySavedProvider.future),
              child: ListView(
                padding: EdgeInsets.fromLTRB(
                  20,
                  MediaQuery.paddingOf(context).top + 20,
                  20,
                  endRoom(context, chosen == null ? 24 : 110),
                ),
                children: [
                  Row(
                    children: [
                      Expanded(
                        child: Text(
                          l10n.tabSaved,
                          style: TextStyle(
                            fontSize: 32,
                            fontWeight: FontWeight.w700,
                            color: p.text,
                          ),
                        ),
                      ),
                      if (units.length > 1)
                        CalmChip(
                          label: chosen == null
                              ? l10n.realtyCompare
                              : l10n.cancel,
                          selected: false,
                          onTap: () => setState(
                            () => _chosen = chosen == null ? [] : null,
                          ),
                        ),
                    ],
                  ),
                  if (chosen != null)
                    Text(
                      l10n.realtyCompareText,
                      style: TextStyle(fontSize: 16, color: p.textSecondary),
                    ),
                  const SizedBox(height: 16),
                  for (final u in units)
                    Padding(
                      padding: const EdgeInsets.only(bottom: 16),
                      child: UnitCard(
                        unit: u,
                        selected: chosen?.contains(u.id),
                        onTap: chosen == null
                            ? null
                            : () => setState(() {
                                if (!chosen.remove(u.id) && chosen.length < 3) {
                                  chosen.add(u.id);
                                }
                              }),
                      ),
                    ),
                ],
              ),
            ),
          ),
          if (chosen != null)
            Positioned(
              left: 20,
              right: 20,
              bottom: endRoom(context, 18),
              child: PrimaryButton(
                label: '${l10n.realtyCompare} (${chosen.length})',
                onPressed: chosen.length < 2
                    ? null
                    : () => context.push(
                        Uri(
                          path: RealtyPaths.compare,
                          queryParameters: {'ids': chosen.join(',')},
                        ).toString(),
                      ),
              ),
            ),
        ],
      ),
    );
  }
}

/// Two or three homes side by side, what differs a line each.
class RealtyCompareScreen extends ConsumerWidget {
  const RealtyCompareScreen({super.key, required this.ids});

  final List<int> ids;

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final p = context.palette;
    final l10n = context.l10n;
    final config = ref.watch(realtyConfigProvider);
    final all = [for (final id in ids) ref.watch(realtyUnitProvider(id))];
    final failed = all.whereType<AsyncError<RealtyUnitDetail>>().firstOrNull;
    final units = [for (final a in all) ?a.value];
    final rows = <(String, List<String>)>[
      (
        l10n.realtyPriceLabel,
        [
          for (final d in units)
            realtyPrice(l10n, config, d.unit.status, d.unit.price) ??
                realtyStatusLabel(l10n, d.unit.status),
        ],
      ),
      (
        l10n.realtyAreaLabel,
        [
          for (final d in units)
            d.unit.area == null
                ? '—'
                : realtyAreaText(l10n, config, d.unit.area!),
        ],
      ),
      (
        l10n.realtyBedroomsLabel,
        [for (final d in units) '${d.unit.bedrooms ?? '—'}'],
      ),
      (
        l10n.realtyBathroomsLabel,
        [for (final d in units) '${d.unit.bathrooms ?? '—'}'],
      ),
      (
        l10n.realtyFloorLabel,
        [for (final d in units) '${d.unit.floor ?? '—'}'],
      ),
      (l10n.realtyLocation, [for (final d in units) d.unit.city ?? '—']),
      (
        l10n.realtyDown,
        [
          for (final d in units)
            d.plan == null ? '—' : '${d.plan!.downPercent}%',
        ],
      ),
      (
        l10n.realtyInstalments,
        [
          for (final d in units)
            d.plan == null ? '—' : l10n.realtyOverYears(d.plan!.years),
        ],
      ),
    ];
    return Scaffold(
      appBar: AppBar(
        leading: appBarBack(context),
        title: Text(l10n.realtyCompare),
      ),
      body: failed != null
          ? ErrorView(
              error: failed.error,
              onRetry: () {
                for (final id in ids) {
                  ref.invalidate(realtyUnitProvider(id));
                }
              },
            )
          : units.length < ids.length
          ? const LoadingView()
          : ListView(
              padding: const EdgeInsets.fromLTRB(16, 8, 16, 32),
              children: [
                Row(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    for (final d in units)
                      Expanded(
                        child: Padding(
                          padding: const EdgeInsets.symmetric(horizontal: 4),
                          child: GestureDetector(
                            onTap: () =>
                                context.push(RealtyPaths.unit(d.unit.id)),
                            child: Column(
                              crossAxisAlignment: CrossAxisAlignment.start,
                              children: [
                                AspectRatio(
                                  aspectRatio: 0.85,
                                  child: AppNetworkImage(
                                    url: d.photos.firstOrNull ?? d.unit.cover,
                                    seed: d.unit.id,
                                    radius: 24,
                                    placeholderIcon: RealtyIcons.building,
                                  ),
                                ),
                                const SizedBox(height: 10),
                                Text(
                                  realtyUnitName(l10n, d.unit),
                                  style: TextStyle(
                                    fontSize: 16,
                                    height: 1.3,
                                    fontWeight: FontWeight.w700,
                                    color: p.text,
                                  ),
                                ),
                              ],
                            ),
                          ),
                        ),
                      ),
                  ],
                ),
                const SizedBox(height: 16),
                for (final (label, values) in rows)
                  if (values.any((v) => v != '—'))
                    Container(
                      margin: const EdgeInsets.only(bottom: 8),
                      padding: const EdgeInsets.symmetric(
                        horizontal: 14,
                        vertical: 14,
                      ),
                      decoration: BoxDecoration(
                        color: p.surface,
                        borderRadius: BorderRadius.circular(20),
                      ),
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Text(
                            label,
                            style: TextStyle(
                              fontSize: 13.5,
                              color: p.textSecondary,
                            ),
                          ),
                          const SizedBox(height: 4),
                          Row(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: [
                              for (final v in values)
                                Expanded(
                                  child: Padding(
                                    padding: const EdgeInsetsDirectional.only(
                                      end: 8,
                                    ),
                                    child: Text(
                                      v,
                                      style: TextStyle(
                                        fontSize: 16,
                                        height: 1.3,
                                        fontWeight: FontWeight.w700,
                                        color: p.text,
                                      ),
                                    ),
                                  ),
                                ),
                            ],
                          ),
                        ],
                      ),
                    ),
              ],
            ),
    );
  }
}
