import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';

import '../../../core/api/models/models.dart';
import '../../../core/format/bidi.dart';
import '../../../core/l10n/l10n.dart';
import '../../../core/providers.dart';
import '../../../core/routing/paths.dart';
import '../../../core/theme/app_icons.dart';
import '../../../core/widgets/common.dart';
import '../../delivery/widgets/delivery_widgets.dart';
import 'road_data.dart';
import '../../shared/auth/country_codes.dart' show ltrIsolate;
import 'road_look.dart';
import 'road_widgets.dart';

/// The pickup or the drop-off in a bar: its icon and its address.
class RoadPlace extends StatelessWidget {
  const RoadPlace({super.key, required this.place, required this.icon});

  final Place place;
  final IconData icon;

  @override
  Widget build(BuildContext context) {
    final ink = DefaultTextStyle.of(context).style.color;
    return Row(
      children: [
        AppIcon(icon, size: 24, filled: true, color: ink),
        const SizedBox(width: 10),
        Expanded(
          child: Text(
            isolate(place.address),
            maxLines: roadLarge(context) ? 4 : 2,
            overflow: TextOverflow.ellipsis,
            style: const TextStyle(
              fontSize: 15.5,
              fontWeight: FontWeight.w700,
              height: 1.4,
            ),
          ),
        ),
      ],
    );
  }
}

/// 302 A job: its cash in large type, the road from the pickup to the
/// drop-off as two bars, and taking it when it waits for a courier.
class RoadJobCard extends ConsumerStatefulWidget {
  const RoadJobCard({super.key, required this.job});

  final CourierJob job;

  @override
  ConsumerState<RoadJobCard> createState() => _RoadJobCardState();
}

class _RoadJobCardState extends ConsumerState<RoadJobCard> {
  bool _busy = false;

  Future<void> _take() async {
    final message = context.l10n.jobTaken;
    setState(() => _busy = true);
    final id = widget.job.id;
    final done = await roadStep(
      context,
      ref,
      id,
      () => ref.read(yallappApiProvider).acceptCourierJob(id),
    );
    if (!mounted) return;
    setState(() => _busy = false);
    if (done) {
      showMessage(context, message);
      context.push(Paths.courierJob(id));
    }
  }

  @override
  Widget build(BuildContext context) {
    final road = Road.of(context);
    final l10n = context.l10n;
    final job = widget.job;
    final waiting = job.status == ShipmentStatus.pending;
    Widget on(Color ink, Widget child) => DefaultTextStyle.merge(
      style: TextStyle(color: ink),
      child: child,
    );
    return Material(
      key: ValueKey('road-job-${job.id}'),
      color: road.panel,
      borderRadius: BorderRadius.circular(32),
      clipBehavior: Clip.antiAlias,
      child: InkWell(
        onTap: () => context.push(Paths.courierJob(job.id)),
        child: Padding(
          padding: const EdgeInsets.only(top: 16, bottom: 14),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: [
              Padding(
                padding: const EdgeInsets.symmetric(horizontal: 20),
                child: Row(
                  children: [
                    Expanded(
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Text(
                            ltrIsolate(job.reference),
                            style: TextStyle(
                              fontSize: 17,
                              fontWeight: FontWeight.w800,
                              color: road.ink,
                            ),
                          ),
                          Text(
                            waiting
                                ? roadSince(l10n, job.createdAt)
                                : shipmentStatusLabel(l10n, job.status),
                            style: TextStyle(
                              fontSize: 13.5,
                              height: 1.5,
                              color: road.soft,
                            ),
                          ),
                        ],
                      ),
                    ),
                    const SizedBox(width: 12),
                    Expanded(
                      child: roadPay(job) == null && roadCash(job) == null
                          ? Text(
                              l10n.roadNothingToCollect,
                              textAlign: TextAlign.end,
                              style: TextStyle(
                                fontSize: 14,
                                fontWeight: FontWeight.w600,
                                color: road.soft,
                              ),
                            )
                          : Column(
                              crossAxisAlignment: CrossAxisAlignment.end,
                              children: [
                                RoadFigure(
                                  // 302.10 The courier's pay first, when the
                                  // company says it; the cash under the job.
                                  roadPay(job) ?? roadCash(job)!,
                                  color: road.ink,
                                  size: 28,
                                ),
                                Text(
                                  roadPay(job) == null
                                      ? l10n.roadCollectCash
                                      : l10n.roadPay,
                                  style: TextStyle(
                                    fontSize: 13,
                                    height: 1.4,
                                    color: road.soft,
                                  ),
                                ),
                              ],
                            ),
                    ),
                  ],
                ),
              ),
              if (roadPay(job) != null)
                Padding(
                  padding: const EdgeInsets.fromLTRB(20, 6, 20, 0),
                  child: Text(
                    roadCash(job) == null
                        ? l10n.roadNothingToCollect
                        : '${l10n.roadCollectCash}: ${roadCash(job)!}',
                    key: ValueKey('road-cash-${job.id}'),
                    style: TextStyle(
                      fontSize: 15,
                      height: 1.5,
                      fontWeight: FontWeight.w600,
                      color: road.ink,
                    ),
                  ),
                ),
              const SizedBox(height: 12),
              RoadLine(
                color: road.bar,
                width: 0.8,
                minHeight: 56,
                child: on(
                  road.onBar,
                  RoadPlace(place: job.pickup, icon: AppIcons.parcel),
                ),
              ),
              const SizedBox(height: 7),
              RoadLine(
                color: road.steel,
                width: 0.94,
                minHeight: 56,
                delay: 1,
                trailing: job.distanceKm == null
                    ? null
                    : RoadFigure(
                        job.distanceKm!.toStringAsFixed(1),
                        unit: l10n.roadKm,
                        color: Road.onEmber,
                        size: 19,
                      ),
                child: on(
                  Road.onEmber,
                  RoadPlace(place: job.dropoff, icon: AppIcons.location),
                ),
              ),
              if (waiting) ...[
                const SizedBox(height: 14),
                Padding(
                  padding: const EdgeInsets.symmetric(horizontal: 14),
                  child: RoadButton(
                    key: ValueKey('road-take-${job.id}'),
                    label: l10n.roadTake,
                    loading: _busy,
                    onPressed: _take,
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
