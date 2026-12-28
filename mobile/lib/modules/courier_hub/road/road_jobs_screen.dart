import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../../core/api/models/models.dart';
import '../../../core/data/paged_controller.dart';
import '../../../core/l10n/l10n.dart';
import '../../../core/widgets/common.dart';
import '../../delivery/data/delivery_providers.dart';
import 'road_data.dart';
import 'road_job_card.dart';
import 'road_look.dart';
import 'road_shell.dart';
import 'road_widgets.dart';

/// The large title of a tab, with a count in Ember.
class RoadTitle extends StatelessWidget {
  const RoadTitle(this.text, {super.key, this.count = 0, this.wrap = false});

  final String text;
  final int count;

  /// As wide as its words, not the line.
  final bool wrap;

  @override
  Widget build(BuildContext context) {
    final road = Road.of(context);
    return Row(
      mainAxisSize: wrap ? MainAxisSize.min : MainAxisSize.max,
      children: [
        Flexible(
          child: Semantics(
            header: true,
            child: Text(
              text,
              style: TextStyle(
                fontSize: 27,
                height: 1.4,
                fontWeight: FontWeight.w800,
                color: road.ink,
              ),
            ),
          ),
        ),
        if (count > 0) ...[
          const SizedBox(width: 12),
          Container(
            constraints: const BoxConstraints(minWidth: 40),
            padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 2),
            decoration: const ShapeDecoration(
              color: Road.ember,
              shape: StadiumBorder(),
            ),
            child: Text(
              '$count',
              textAlign: TextAlign.center,
              style: const TextStyle(
                fontSize: 18,
                height: 1.5,
                fontWeight: FontWeight.w800,
                color: Road.onEmber,
              ),
            ),
          ),
        ],
      ],
    );
  }
}

/// 302 The jobs: those waiting for a courier first (when the company lets
/// couriers take them), then the ones with this courier.
class RoadJobsScreen extends ConsumerWidget {
  const RoadJobsScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final road = Road.of(context);
    final l10n = context.l10n;
    final me = ref.watch(courierProfileProvider).value;
    final waiting = ref.watch(availableJobsProvider);
    final mine = ref.watch(activeJobsProvider);
    final open = me?.assignment == DeliveryAssignment.open;
    if (me == null || mine.isInitialLoading) {
      final error = ref.watch(courierProfileProvider).error;
      return Scaffold(
        body: error == null
            ? const LoadingView()
            : SafeArea(
                child: ErrorView(error: error, onRetry: () => roadReload(ref)),
              ),
      );
    }
    Widget note(String text) => Padding(
      padding: const EdgeInsets.fromLTRB(20, 6, 20, 10),
      child: Text(
        text,
        style: TextStyle(fontSize: 16, height: 1.6, color: road.soft),
      ),
    );
    List<Widget> cards(
      PagedState<CourierJob> state,
      PagedController<CourierJob> list,
    ) => [
      if (state.error != null && state.items.isEmpty)
        ErrorView(error: state.error!, onRetry: list.retry),
      for (final job in state.items)
        Padding(
          padding: const EdgeInsets.fromLTRB(12, 0, 12, 12),
          child: RoadJobCard(job: job),
        ),
      if (state.hasMore && state.items.isNotEmpty)
        Center(
          child: TextButton(
            onPressed: state.loading ? null : list.loadMore,
            child: Text(l10n.more),
          ),
        ),
    ];
    return RoadBarOver(
      scene: false,
      child: Scaffold(
        backgroundColor: road.ground,
        body: SafeArea(
          bottom: false,
          child: RefreshIndicator(
            onRefresh: () async => roadReload(ref),
            child: ListView(
              key: const ValueKey('road-jobs'),
              padding: EdgeInsets.only(top: 14, bottom: roadEnd(context)),
              children: [
                if (open) ...[
                  Padding(
                    padding: const EdgeInsets.fromLTRB(20, 0, 20, 12),
                    child: RoadTitle(l10n.roadNewJobs, count: waiting.count),
                  ),
                  if (!me.onDuty)
                    note(l10n.roadGoOnToSee)
                  else if (waiting.isEmpty)
                    note(l10n.roadNoneWaiting),
                  if (me.onDuty)
                    ...cards(waiting, ref.read(availableJobsProvider.notifier)),
                  const SizedBox(height: 14),
                ],
                Padding(
                  padding: const EdgeInsets.fromLTRB(20, 0, 20, 12),
                  child: RoadTitle(l10n.roadMine, count: mine.count),
                ),
                if (mine.isEmpty)
                  note(open ? l10n.noJobsTitle : l10n.roadAssignedByCompany),
                ...cards(mine, ref.read(activeJobsProvider.notifier)),
              ],
            ),
          ),
        ),
      ),
    );
  }
}
