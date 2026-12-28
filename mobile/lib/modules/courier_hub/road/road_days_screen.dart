import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';

import '../../../core/api/models/models.dart';
import '../../../core/format/bidi.dart';
import '../../../core/format/dates.dart';
import '../../../core/l10n/l10n.dart';
import '../../../core/routing/paths.dart';
import '../../../core/theme/app_icons.dart';
import '../../../core/widgets/common.dart';
import '../../delivery/data/delivery_providers.dart';
import '../../delivery/widgets/delivery_widgets.dart';
import 'road_data.dart';
import 'road_jobs_screen.dart' show RoadTitle;
import '../../shared/auth/country_codes.dart' show ltrIsolate;
import 'road_look.dart';
import 'road_shell.dart';
import 'road_widgets.dart';

/// 302 The courier's days: the cash collected today, in the last 7 or 30
/// days, the deliveries and the distance, then the finished jobs.
class RoadDaysScreen extends ConsumerStatefulWidget {
  const RoadDaysScreen({super.key});

  @override
  ConsumerState<RoadDaysScreen> createState() => _RoadDaysScreenState();
}

class _RoadDaysScreenState extends ConsumerState<RoadDaysScreen> {
  int _days = 7;

  @override
  Widget build(BuildContext context) {
    final road = Road.of(context);
    final l10n = context.l10n;
    final async = ref.watch(courierSummaryProvider);
    final summary = async.value;
    final done = ref.watch(doneJobsProvider);
    final list = ref.read(doneJobsProvider.notifier);
    return RoadBarOver(
      scene: false,
      child: Scaffold(
        backgroundColor: road.ground,
        body: SafeArea(
          bottom: false,
          child: RefreshIndicator(
            onRefresh: () async {
              ref.invalidate(courierSummaryProvider);
              await list.reload();
            },
            child: ListView(
              key: const ValueKey('road-days'),
              padding: EdgeInsets.only(top: 14, bottom: roadEnd(context)),
              children: [
                if (summary != null)
                  ..._period(context, road, summary)
                else if (async.isLoading)
                  const SizedBox(height: 220, child: LoadingView()),
                Padding(
                  padding: const EdgeInsets.fromLTRB(20, 26, 20, 10),
                  child: RoadTitle(l10n.roadDone),
                ),
                if (done.error != null && done.items.isEmpty)
                  ErrorView(error: done.error!, onRetry: list.retry)
                else if (done.isEmpty)
                  Padding(
                    padding: const EdgeInsets.symmetric(horizontal: 20),
                    child: Text(
                      l10n.roadNoneDone,
                      style: TextStyle(
                        fontSize: 16,
                        height: 1.6,
                        color: road.soft,
                      ),
                    ),
                  )
                else
                  for (final (i, job) in done.items.indexed)
                    _DoneJob(
                      job: job,
                      day: i == 0 || _day(done.items[i - 1]) != _day(job)
                          ? _day(job)
                          : null,
                    ),
                if (done.hasMore && done.items.isNotEmpty)
                  Center(
                    child: TextButton(
                      onPressed: done.loading ? null : list.loadMore,
                      child: Text(l10n.more),
                    ),
                  ),
              ],
            ),
          ),
        ),
      ),
    );
  }

  static DateTime _at(CourierJob job) =>
      (job.timeline.lastOrNull?.at ?? job.createdAt).toLocal();

  static String _day(CourierJob job) => shortDayLabel(_at(job));

  List<Widget> _period(
    BuildContext context,
    Road road,
    CourierSummary summary,
  ) {
    final l10n = context.l10n;
    final total = summary.total(_days);
    String cash(double v) => roadMoney(v, summary.currency);
    // 302.10 The courier's own pay leads, when the company says it.
    final byPay = summary.pays;
    final byCash = byPay || summary.days.any((d) => d.collected > 0);
    double sum(CourierDay d) => byPay ? d.earned : d.collected;
    Widget money(double sum, Color color, double size, Key key) => RoadNumber(
      sum,
      key: key,
      color: color,
      size: size,
      format: (v) => cash(v == sum ? v : v.roundToDouble()),
    );
    final shown = summary.lastDays(_days == 1 ? 7 : _days);
    return [
      Padding(
        padding: const EdgeInsets.symmetric(horizontal: 14),
        child: Container(
          padding: const EdgeInsets.all(5),
          decoration: BoxDecoration(
            color: road.panel,
            borderRadius: BorderRadius.circular(30),
          ),
          child: Row(
            children: [
              for (final (days, label) in [
                (1, l10n.roadPeriodToday),
                (7, l10n.roadPeriodWeek),
                (30, l10n.roadPeriodMonth),
              ])
                Expanded(
                  child: Semantics(
                    selected: _days == days,
                    button: true,
                    child: Material(
                      color: _days == days ? road.bar : road.panel,
                      borderRadius: BorderRadius.circular(25),
                      clipBehavior: Clip.antiAlias,
                      child: InkWell(
                        key: ValueKey('road-period-$days'),
                        onTap: () => setState(() => _days = days),
                        child: Container(
                          constraints: const BoxConstraints(minHeight: 50),
                          alignment: Alignment.center,
                          padding: const EdgeInsets.symmetric(
                            horizontal: 4,
                            vertical: 8,
                          ),
                          child: Text(
                            label,
                            textAlign: TextAlign.center,
                            style: TextStyle(
                              fontSize: 15.5,
                              height: 1.4,
                              fontWeight: FontWeight.w700,
                              color: _days == days ? road.onBar : road.ink,
                            ),
                          ),
                        ),
                      ),
                    ),
                  ),
                ),
            ],
          ),
        ),
      ),
      const SizedBox(height: 22),
      Padding(
        padding: const EdgeInsets.symmetric(horizontal: 20),
        child: RoadBars(
          key: ValueKey('road-bars-$_days'),
          height: 120,
          bars: [
            for (final d in shown)
              (
                value: byCash ? sum(d) : d.delivered.toDouble(),
                label: shown.length > 7 ? null : chipWeekday(d.date),
                semantics:
                    '${dayLabel(d.date)}: '
                    '${byCash ? cash(sum(d)) : d.delivered}',
              ),
          ],
        ),
      ),
      const SizedBox(height: 20),
      if (byPay) ...[
        RoadLine(
          color: Road.ember,
          width: 0.95,
          minHeight: 96,
          trailing: money(
            total.earned,
            Road.onEmber,
            38,
            const ValueKey('road-earned'),
          ),
          child: _word(l10n.roadEarned, Road.onEmber),
        ),
        const SizedBox(height: 9),
      ],
      RoadLine(
        color: byPay ? road.bar : Road.ember,
        width: byPay ? 0.88 : 0.95,
        minHeight: byPay ? 76 : 96,
        delay: byPay ? 1 : 0,
        trailing: money(
          total.collected,
          byPay ? road.onBar : Road.onEmber,
          byPay ? 30 : 38,
          const ValueKey('road-cash'),
        ),
        child: _word(l10n.roadCashCollected, byPay ? road.onBar : Road.onEmber),
      ),
      const SizedBox(height: 9),
      RoadLine(
        color: byPay ? road.steel : road.bar,
        width: 0.76,
        delay: byPay ? 2 : 1,
        trailing: RoadNumber(
          total.delivered.toDouble(),
          color: byPay ? Road.onEmber : road.onBar,
        ),
        child: _word(l10n.roadDeliveries, byPay ? Road.onEmber : road.onBar),
      ),
      const SizedBox(height: 9),
      RoadLine(
        color: byPay ? road.raised : road.steel,
        width: byPay ? 0.82 : 0.86,
        delay: byPay ? 3 : 2,
        trailing: RoadNumber(
          total.distanceKm,
          color: byPay ? road.ink : Road.onEmber,
          size: 32,
          unit: l10n.roadKm,
          format: (v) => v.toStringAsFixed(1),
        ),
        child: _word(l10n.roadDistance, byPay ? road.ink : Road.onEmber),
      ),
      Padding(
        padding: const EdgeInsets.fromLTRB(20, 14, 20, 0),
        child: Text(
          byPay ? l10n.roadPayNote : l10n.roadCashNote,
          style: TextStyle(fontSize: 14, height: 1.6, color: road.soft),
        ),
      ),
    ];
  }

  Widget _word(String text, Color color) => Text(
    text,
    style: TextStyle(
      fontSize: 16,
      height: 1.4,
      fontWeight: FontWeight.w700,
      color: color,
    ),
  );
}

/// A finished job on its day: a short bar in how it ended, its number, the
/// drop-off and the hour.
class _DoneJob extends StatelessWidget {
  const _DoneJob({required this.job, this.day});

  final CourierJob job;

  /// The day's name above its first job.
  final String? day;

  @override
  Widget build(BuildContext context) {
    final road = Road.of(context);
    final l10n = context.l10n;
    final delivered = job.status == ShipmentStatus.delivered;
    return Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: [
        if (day != null)
          Padding(
            padding: const EdgeInsets.fromLTRB(20, 12, 20, 6),
            child: Text(
              day!,
              style: TextStyle(
                fontSize: 15,
                fontWeight: FontWeight.w700,
                color: road.soft,
              ),
            ),
          ),
        InkWell(
          onTap: () => context.push(Paths.courierJob(job.id)),
          child: Padding(
            padding: const EdgeInsetsDirectional.fromSTEB(0, 8, 20, 8),
            child: Row(
              children: [
                Container(
                  width: 58,
                  height: 46,
                  decoration: BoxDecoration(
                    color: delivered ? road.bar : road.idle,
                    borderRadius: const BorderRadiusDirectional.horizontal(
                      end: Radius.circular(23),
                    ),
                  ),
                  child: AppIcon(
                    delivered ? AppIcons.check : AppIcons.close,
                    size: 26,
                    color: delivered ? road.onBar : road.ink,
                  ),
                ),
                const SizedBox(width: 14),
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(
                        isolate(job.dropoff.address),
                        maxLines: 2,
                        overflow: TextOverflow.ellipsis,
                        style: TextStyle(
                          fontSize: 16,
                          height: 1.45,
                          fontWeight: FontWeight.w700,
                          color: road.ink,
                        ),
                      ),
                      Text(
                        '${ltrIsolate(job.reference)} · '
                        '${shipmentStatusLabel(l10n, job.status)}',
                        style: TextStyle(
                          fontSize: 14,
                          height: 1.5,
                          color: road.soft,
                        ),
                      ),
                    ],
                  ),
                ),
                const SizedBox(width: 12),
                Text(
                  clockTime(_RoadDaysScreenState._at(job)),
                  style: TextStyle(
                    fontSize: 16,
                    fontWeight: FontWeight.w700,
                    color: road.ink,
                  ),
                ),
              ],
            ),
          ),
        ),
      ],
    );
  }
}
