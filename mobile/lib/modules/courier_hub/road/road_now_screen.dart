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
import '../data/courier_hub.dart';
import '../widgets/company_widgets.dart';
import 'road_data.dart';
import 'road_look.dart';
import 'road_map.dart';
import 'road_shell.dart';
import 'road_widgets.dart';

/// 302 "Now": where the courier is going, on the map, what to collect there,
/// the jobs waiting, and the day so far. With no job, or off duty, the look's
/// speed lines instead of the map, and what to do about it.
class RoadNowScreen extends ConsumerStatefulWidget {
  const RoadNowScreen({super.key});

  @override
  ConsumerState<RoadNowScreen> createState() => _RoadNowScreenState();
}

class _RoadNowScreenState extends ConsumerState<RoadNowScreen> {
  RoadSharing? _sharing;

  @override
  void dispose() {
    _sharing?.hold(this, false);
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final road = Road.of(context);
    final l10n = context.l10n;
    final profile = ref.watch(courierProfileProvider);
    final active = ref.watch(activeJobsProvider);
    final waiting = ref.watch(availableJobsProvider);
    final job = roadCurrent(active.items);
    final sharing = ref.watch(roadSharingProvider);
    _sharing = sharing..hold(this, roadLive(ref, job));
    final me = profile.value;
    if (me == null || (active.isInitialLoading && job == null)) {
      final error = profile.error;
      return Scaffold(
        body: error != null
            ? SafeArea(
                child: ErrorView(
                  error: error,
                  onRetry: () => ref.invalidate(courierProfileProvider),
                ),
              )
            : const LoadingView(),
      );
    }
    final screen = MediaQuery.sizeOf(context).height;
    // The map leads; with very large words, the words do.
    final top = (screen * (roadLarge(context) ? 0.36 : 0.41)).clamp(260, 400);
    final located = job != null && (job.pickup.located || job.dropoff.located);
    void open() => context.push(Paths.courierJob(job!.id));
    return RoadBarOver(
      scene: !located,
      child: Scaffold(
        backgroundColor: road.ground,
        body: RefreshIndicator(
          onRefresh: () async => roadReload(ref),
          child: ListView(
            key: const ValueKey('road-now'),
            padding: EdgeInsets.only(bottom: roadEnd(context)),
            children: [
              if (job != null && located)
                ValueListenableBuilder(
                  valueListenable: sharing.sharer.position,
                  builder: (context, at, _) {
                    final here = job.status.live ? at : null;
                    return Stack(
                      children: [
                        SizedBox(
                          height: top.toDouble(),
                          child: GestureDetector(
                            onTap: open,
                            child: RoadMap(
                              job: job,
                              courier: here,
                              still: true,
                              padding: EdgeInsets.only(
                                top: MediaQuery.paddingOf(context).top + 60,
                                bottom: 48,
                              ),
                            ),
                          ),
                        ),
                        Padding(
                          padding: EdgeInsets.only(top: top - 46),
                          child: _Heading(job: job, at: here, onTap: open),
                        ),
                        const _TopBar(),
                      ],
                    );
                  },
                )
              else ...[
                Stack(
                  children: [
                    RoadScene(
                      height: top.toDouble(),
                      moving: me.onDuty,
                      top: MediaQuery.paddingOf(context).top + 64,
                    ),
                    const _TopBar(),
                  ],
                ),
                if (job != null)
                  Transform.translate(
                    offset: const Offset(0, -46),
                    child: _Heading(job: job, at: null, onTap: open),
                  )
                else
                  _Free(me: me),
              ],
              const SizedBox(height: 9),
              if (job != null) ...[
                RoadLine(
                  color: road.bar,
                  width: 0.8,
                  delay: 1,
                  onTap: open,
                  trailing: roadCash(job) == null
                      ? null
                      : RoadFigure(roadCash(job)!, color: road.onBar, size: 28),
                  child: _Word(
                    roadCash(job) == null
                        ? l10n.roadNothingToCollect
                        : l10n.roadCollectCash,
                    color: road.onBar,
                  ),
                ),
                const SizedBox(height: 9),
              ],
              if (me.assignment == DeliveryAssignment.open && me.onDuty)
                RoadLine(
                  key: const ValueKey('road-new-jobs'),
                  color: road.steel,
                  delay: 2,
                  // It drives in again when another job arrives.
                  replay: waiting.count,
                  onTap: () => context.go(RoadPaths.jobs),
                  trailing: RoadNumber(
                    waiting.count.toDouble(),
                    color: Road.onEmber,
                  ),
                  child: _Word(l10n.roadNewJobs, color: Road.onEmber),
                ),
              if (active.count > 1)
                Align(
                  alignment: AlignmentDirectional.centerStart,
                  child: Padding(
                    padding: const EdgeInsetsDirectional.only(
                      start: 10,
                      top: 6,
                    ),
                    child: TextButton(
                      onPressed: () => context.go(RoadPaths.jobs),
                      child: Text(
                        l10n.roadMoreJobs(active.count - 1),
                        style: TextStyle(
                          fontSize: 15,
                          fontWeight: FontWeight.w700,
                          color: road.emberInk,
                        ),
                      ),
                    ),
                  ),
                ),
              const _Day(),
            ],
          ),
        ),
      ),
    );
  }
}

class _Word extends StatelessWidget {
  const _Word(this.text, {required this.color});

  final String text;
  final Color color;

  @override
  Widget build(BuildContext context) => Text(
    text,
    style: TextStyle(
      fontSize: 16,
      height: 1.4,
      fontWeight: FontWeight.w700,
      color: color,
    ),
  );
}

/// The company and the notifications, over the map.
class _TopBar extends ConsumerWidget {
  const _TopBar();

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final road = Road.of(context);
    final link = ref.watch(courierHubLinkProvider);
    return SafeArea(
      bottom: false,
      child: Padding(
        padding: const EdgeInsetsDirectional.fromSTEB(12, 6, 12, 0),
        child: Row(
          children: [
            if (link != null)
              Expanded(
                child: Align(
                  alignment: AlignmentDirectional.centerStart,
                  child: Semantics(
                    button: link.canSwitch,
                    hint: link.canSwitch ? context.l10n.hubSwitchCompany : null,
                    child: Material(
                      key: const ValueKey('hub-company-bar'),
                      color: road.afloat,
                      borderRadius: BorderRadius.circular(26),
                      clipBehavior: Clip.antiAlias,
                      child: InkWell(
                        key: link.canSwitch
                            ? const ValueKey('hub-switch-company')
                            : null,
                        onTap: link.canSwitch ? link.switchCompany : null,
                        child: ConstrainedBox(
                          constraints: const BoxConstraints(minHeight: 52),
                          child: Padding(
                            padding: const EdgeInsetsDirectional.fromSTEB(
                              8,
                              6,
                              16,
                              6,
                            ),
                            child: Row(
                              mainAxisSize: MainAxisSize.min,
                              children: [
                                CompanyLogo(company: link.company, size: 36),
                                const SizedBox(width: 10),
                                Flexible(
                                  child: Text(
                                    link.company.name,
                                    maxLines: 1,
                                    overflow: TextOverflow.ellipsis,
                                    style: TextStyle(
                                      fontSize: 15,
                                      height: 1.4,
                                      fontWeight: FontWeight.w700,
                                      color: road.ink,
                                    ),
                                  ),
                                ),
                                if (link.canSwitch) ...[
                                  const SizedBox(width: 8),
                                  AppIcon(
                                    AppIcons.swap,
                                    size: 20,
                                    color: road.soft,
                                  ),
                                ],
                              ],
                            ),
                          ),
                        ),
                      ),
                    ),
                  ),
                ),
              ),
            const SizedBox(width: 8),
            IconButton.filled(
              tooltip: context.l10n.notifications,
              style: IconButton.styleFrom(
                backgroundColor: road.afloat,
                minimumSize: const Size.square(52),
              ),
              onPressed: () => context.push(Paths.notifications),
              icon: AppIcon(AppIcons.notifications, size: 26, color: road.ink),
            ),
          ],
        ),
      ),
    );
  }
}

/// Where to now, and how far.
class _Heading extends StatelessWidget {
  const _Heading({required this.job, required this.at, required this.onTap});

  final CourierJob job;
  final ({double lat, double lng})? at;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) {
    final l10n = context.l10n;
    final left = roadLeft(job, at);
    return RoadLine(
      key: const ValueKey('road-heading'),
      color: Road.ember,
      width: 0.95,
      minHeight: 92,
      onTap: onTap,
      trailing: left == null
          ? const AppIcon(AppIcons.forward, size: 34, color: Road.onEmber)
          : RoadFigure(
              left.toStringAsFixed(1),
              unit: l10n.roadKm,
              color: Road.onEmber,
              size: 38,
            ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        mainAxisSize: MainAxisSize.min,
        children: [
          Text(
            job.status.live ? l10n.roadHeadingTo : l10n.roadPickUpFrom,
            style: const TextStyle(
              fontSize: 14,
              height: 1.4,
              fontWeight: FontWeight.w600,
              color: Road.onEmber,
            ),
          ),
          Text(
            isolate(roadTarget(job).address),
            maxLines: roadLarge(context) ? 4 : 2,
            overflow: TextOverflow.ellipsis,
            style: const TextStyle(
              fontSize: 18,
              height: 1.4,
              fontWeight: FontWeight.w800,
              color: Road.onEmber,
            ),
          ),
        ],
      ),
    );
  }
}

/// Nothing to deliver now.
class _Free extends ConsumerStatefulWidget {
  const _Free({required this.me});

  final CourierProfile me;

  @override
  ConsumerState<_Free> createState() => _FreeState();
}

class _FreeState extends ConsumerState<_Free> {
  bool _busy = false;

  @override
  Widget build(BuildContext context) {
    final road = Road.of(context);
    final l10n = context.l10n;
    final on = widget.me.onDuty;
    return Padding(
      padding: const EdgeInsets.fromLTRB(20, 22, 20, 14),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          Semantics(
            header: true,
            child: Text(
              on ? l10n.roadFreeTitle : l10n.roadOffTitle,
              style: TextStyle(
                fontSize: 28,
                height: 1.35,
                fontWeight: FontWeight.w800,
                color: road.ink,
              ),
            ),
          ),
          const SizedBox(height: 4),
          Text(
            on ? l10n.roadFreeMessage : l10n.roadOffMessage,
            style: TextStyle(fontSize: 16, height: 1.6, color: road.soft),
          ),
          if (!on) ...[
            const SizedBox(height: 18),
            RoadButton(
              key: const ValueKey('road-go-on-duty'),
              label: l10n.roadGoOnDuty,
              icon: AppIcons.duty,
              loading: _busy,
              onPressed: () async {
                setState(() => _busy = true);
                await roadSetDuty(context, ref, true);
                if (mounted) setState(() => _busy = false);
              },
            ),
          ],
        ],
      ),
    );
  }
}

/// The cash collected today and the last seven days, when the company's
/// server says them; else the deliveries of the day.
class _Day extends ConsumerWidget {
  const _Day();

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final road = Road.of(context);
    final l10n = context.l10n;
    final summary = ref.watch(courierSummaryProvider).value;
    final me = ref.watch(courierProfileProvider).value;
    if (summary == null) {
      if (me == null || me.deliveredToday == 0) return const SizedBox.shrink();
      return Padding(
        padding: const EdgeInsets.fromLTRB(20, 18, 20, 0),
        child: Text(
          l10n.courierDeliveredToday(me.deliveredToday),
          style: TextStyle(
            fontSize: 17,
            fontWeight: FontWeight.w700,
            color: road.ink,
          ),
        ),
      );
    }
    final week = summary.lastDays(7);
    final today = week.last;
    String cash(double v) => roadMoney(v, summary.currency);
    // A company whose customers pay by card has no cash to show.
    // 302.10 The courier's own pay first, when the company says it.
    final byPay = summary.pays;
    final byCash = byPay || week.any((d) => d.collected > 0);
    double sum(CourierDay d) => byPay ? d.earned : d.collected;
    final words = Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Text(
          byPay
              ? l10n.roadEarnedToday
              : byCash
              ? l10n.roadCashToday
              : l10n.roadDeliveredToday,
          style: TextStyle(fontSize: 14, height: 1.5, color: road.soft),
        ),
        RoadNumber(
          byCash ? sum(today) : today.delivered.toDouble(),
          color: road.ink,
          size: 32,
          format: byCash
              ? (v) => cash(v == sum(today) ? v : v.roundToDouble())
              : null,
        ),
      ],
    );
    final bars = RoadBars(
      height: 62,
      bars: [
        for (final d in week)
          (
            value: byCash ? sum(d) : d.delivered.toDouble(),
            label: chipWeekday(d.date),
            semantics:
                '${dayLabel(d.date)}: ${byCash ? cash(sum(d)) : d.delivered}',
          ),
      ],
    );
    return InkWell(
      key: const ValueKey('road-day'),
      onTap: () => context.go(RoadPaths.days),
      child: Padding(
        padding: const EdgeInsets.fromLTRB(20, 16, 20, 12),
        child: roadLarge(context)
            ? Column(
                crossAxisAlignment: CrossAxisAlignment.stretch,
                children: [words, const SizedBox(height: 12), bars],
              )
            : Row(
                crossAxisAlignment: CrossAxisAlignment.end,
                children: [
                  Expanded(flex: 4, child: words),
                  const SizedBox(width: 16),
                  Expanded(flex: 6, child: bars),
                ],
              ),
      ),
    );
  }
}
