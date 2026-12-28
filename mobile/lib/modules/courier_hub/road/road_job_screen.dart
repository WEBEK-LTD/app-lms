import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';

import '../../../core/api/models/models.dart';
import '../../../core/format/bidi.dart';
import '../../../core/l10n/l10n.dart';
import '../../../core/providers.dart';
import '../../../core/services/external_links.dart';
import '../../../core/theme/app_icons.dart';
import '../../../core/widgets/common.dart';
import '../../delivery/data/delivery_providers.dart';
import '../../delivery/screens/courier_job_screen.dart' show ReasonDialog;
import '../../delivery/widgets/delivery_widgets.dart';
import '../../taxi/widgets/navigate_button.dart';
import 'road_data.dart';
import '../../shared/auth/country_codes.dart' show ltrIsolate;
import 'road_look.dart';
import 'road_map.dart';
import 'road_shell.dart';
import 'road_widgets.dart';

/// 302 One job on the road: the map on top, who and where now, what to
/// collect, calling and navigating side by side, and the next step as a bar
/// to slide at the bottom, under the thumb.
class RoadJobScreen extends ConsumerStatefulWidget {
  const RoadJobScreen({super.key, required this.jobId});

  final int jobId;

  @override
  ConsumerState<RoadJobScreen> createState() => _RoadJobScreenState();
}

class _RoadJobScreenState extends ConsumerState<RoadJobScreen> {
  RoadSharing? _sharing;
  bool _busy = false;

  @override
  void dispose() {
    _sharing?.hold(this, false);
    super.dispose();
  }

  void _leave() => context.canPop() ? context.pop() : context.go(RoadPaths.now);

  Future<bool> _run(Future<CourierJob> Function() step) async {
    setState(() => _busy = true);
    final done = await roadStep(context, ref, widget.jobId, step);
    if (mounted) setState(() => _busy = false);
    return done;
  }

  Future<void> _take() async {
    final message = context.l10n.jobTaken;
    final done = await _run(
      () => ref.read(yallappApiProvider).acceptCourierJob(widget.jobId),
    );
    if (done && mounted) showMessage(context, message);
  }

  Future<void> _step(CourierJob job, JobStep step, {bool ask = false}) async {
    final l10n = context.l10n;
    String? note;
    if (step == JobStep.failed) {
      note = await showDialog<String>(
        context: context,
        builder: (_) => const ReasonDialog(),
      );
      if (note == null || note.trim().isEmpty) return;
    } else if (step == JobStep.released) {
      final yes = await confirmAction(
        context,
        title: l10n.stepReleased,
        message: l10n.releaseConfirm,
        confirmLabel: l10n.stepReleased,
      );
      if (!yes) return;
    } else if (ask) {
      final yes = await confirmAction(
        context,
        title: l10n.roadMarkDelivered,
        message: l10n.roadMarkDeliveredMessage,
        confirmLabel: l10n.stepDelivered,
      );
      if (!yes) return;
    }
    if (!mounted) return;
    final done = await _run(
      () => ref
          .read(yallappApiProvider)
          .moveCourierJob(widget.jobId, step, note: note),
    );
    if (!done || !mounted) return;
    if (step == JobStep.delivered) {
      await _showDelivered(job);
      if (mounted) _leave();
    } else {
      showMessage(context, l10n.jobUpdated);
      if (step == JobStep.released) _leave();
    }
  }

  Future<void> _showDelivered(CourierJob job) {
    HapticFeedback.heavyImpact();
    return showGeneralDialog<void>(
      context: context,
      barrierDismissible: false,
      transitionDuration: roadStill(context)
          ? Duration.zero
          : const Duration(milliseconds: 180),
      pageBuilder: (context, _, _) => _Delivered(job: job),
    );
  }

  @override
  Widget build(BuildContext context) {
    final road = Road.of(context);
    final async = ref.watch(courierJobProvider(widget.jobId));
    final job = async.value;
    final sharing = ref.watch(roadSharingProvider);
    final live = roadLive(ref, job);
    _sharing = sharing..hold(this, live);
    if (job == null) {
      return Scaffold(
        backgroundColor: road.ground,
        body: SafeArea(
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Padding(
                padding: const EdgeInsets.all(12),
                child: _Back(onTap: _leave),
              ),
              Expanded(
                child: async.error == null
                    ? const LoadingView()
                    : ErrorView(
                        error: async.error!,
                        onRetry: () =>
                            ref.invalidate(courierJobProvider(widget.jobId)),
                      ),
              ),
            ],
          ),
        ),
      );
    }
    final screen = MediaQuery.sizeOf(context).height;
    // Very large words on a small phone leave no room for a map to say
    // anything: the way there is one tap away.
    final located =
        (job.pickup.located || job.dropoff.located) &&
        !(roadLarge(context) && screen < 760);
    final map = (screen * (roadLarge(context) ? 0.24 : 0.42)).clamp(150, 400);
    return RoadBarOver(
      scene: false,
      child: Scaffold(
        backgroundColor: road.panel,
        body: Stack(
          children: [
            if (located)
              Positioned(
                left: 0,
                right: 0,
                top: 0,
                height: map + 30,
                child: ValueListenableBuilder(
                  valueListenable: sharing.sharer.position,
                  builder: (context, at, _) => RoadMap(
                    key: const ValueKey('job-map'),
                    job: job,
                    courier: live ? at : null,
                    padding: EdgeInsets.only(
                      top: MediaQuery.paddingOf(context).top,
                      bottom: 30,
                    ),
                  ),
                ),
              ),
            Column(
              children: [
                SizedBox(
                  height: located
                      ? map.toDouble()
                      : MediaQuery.paddingOf(context).top + 68,
                ),
                Expanded(
                  child: Material(
                    color: road.panel,
                    borderRadius: const BorderRadius.vertical(
                      top: Radius.circular(32),
                    ),
                    clipBehavior: Clip.antiAlias,
                    child: RefreshIndicator(
                      onRefresh: () async =>
                          ref.invalidate(courierJobProvider(widget.jobId)),
                      child: ValueListenableBuilder(
                        valueListenable: sharing.sharer.position,
                        builder: (context, at, _) => _Sheet(
                          job: job,
                          at: live ? at : null,
                          sharing: live,
                        ),
                      ),
                    ),
                  ),
                ),
                _Bottom(
                  job: job,
                  busy: _busy,
                  onTake: _take,
                  onStep: (step, {ask = false}) => _step(job, step, ask: ask),
                ),
              ],
            ),
            SafeArea(
              bottom: false,
              child: Padding(
                padding: const EdgeInsets.fromLTRB(12, 8, 12, 0),
                child: Row(
                  children: [
                    _Back(onTap: _leave),
                    const Spacer(),
                    Container(
                      padding: const EdgeInsets.symmetric(
                        horizontal: 18,
                        vertical: 11,
                      ),
                      decoration: ShapeDecoration(
                        color: located ? road.afloat : road.raised,
                        shape: const StadiumBorder(),
                      ),
                      child: Text(
                        ltrIsolate(job.reference),
                        style: TextStyle(
                          fontSize: 16,
                          fontWeight: FontWeight.w800,
                          color: road.ink,
                        ),
                      ),
                    ),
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

class _Back extends StatelessWidget {
  const _Back({required this.onTap});

  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) {
    final road = Road.of(context);
    return IconButton.filled(
      key: const ValueKey('road-back'),
      tooltip: MaterialLocalizations.of(context).backButtonTooltip,
      style: IconButton.styleFrom(
        backgroundColor: road.afloat,
        minimumSize: const Size.square(52),
      ),
      onPressed: onTap,
      icon: AppIcon(AppIcons.back, size: 30, color: road.ink),
    );
  }
}

/// Who, where, how far, what to collect, and the rest of the job below.
class _Sheet extends ConsumerWidget {
  const _Sheet({required this.job, required this.at, required this.sharing});

  final CourierJob job;
  final ({double lat, double lng})? at;
  final bool sharing;

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final road = Road.of(context);
    final l10n = context.l10n;
    final live = job.status.live;
    final target = roadTarget(job);
    final working = job.status.active && job.status != ShipmentStatus.pending;
    final name = live ? job.recipientName : job.senderName;
    final phone = live ? job.recipientPhone : job.senderPhone;
    final left = working ? roadLeft(job, at) : job.distanceKm;
    TextStyle soft(double size) =>
        TextStyle(fontSize: size, height: 1.5, color: road.soft);
    return ListView(
      key: const ValueKey('job-view'),
      padding: const EdgeInsets.only(top: 18, bottom: 20),
      children: [
        Padding(
          padding: const EdgeInsets.symmetric(horizontal: 22),
          child: _OrAlone(
            trailing: left == null
                ? null
                : RoadFigure(
                    left.toStringAsFixed(1),
                    unit: l10n.roadKm,
                    color: road.ink,
                    size: 36,
                  ),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  working
                      ? (live ? l10n.sendDropoff : l10n.sendPickup)
                      : shipmentStatusLabel(l10n, job.status),
                  style: soft(14),
                ),
                Semantics(
                  header: true,
                  child: Text(
                    isolate(name),
                    style: TextStyle(
                      fontSize: 22,
                      height: 1.4,
                      fontWeight: FontWeight.w800,
                      color: road.ink,
                    ),
                  ),
                ),
                Text(
                  [
                    isolate(target.address),
                    if (target.details != null) isolate(target.details!),
                  ].join(' · '),
                  style: TextStyle(fontSize: 16, height: 1.5, color: road.ink),
                ),
              ],
            ),
          ),
        ),
        const SizedBox(height: 14),
        RoadLine(
          color: road.bar,
          width: 0.9,
          minHeight: 62,
          trailing: roadCash(job) == null
              ? null
              : RoadFigure(
                  roadCash(job)!,
                  key: const ValueKey('job-collect'),
                  color: road.onBar,
                  size: 27,
                ),
          child: Text(
            roadCash(job) == null ? l10n.jobPaidByCard : l10n.roadCollectCash,
            style: TextStyle(
              fontSize: 16,
              height: 1.4,
              fontWeight: FontWeight.w700,
              color: road.onBar,
            ),
          ),
        ),
        if (roadPay(job) case final pay?) ...[
          const SizedBox(height: 8),
          RoadLine(
            color: road.steel,
            width: 0.74,
            minHeight: 62,
            delay: 1,
            trailing: RoadFigure(
              pay,
              key: const ValueKey('job-pay'),
              color: Road.onEmber,
              size: 24,
            ),
            child: Text(
              l10n.roadPay,
              style: const TextStyle(
                fontSize: 16,
                height: 1.4,
                fontWeight: FontWeight.w700,
                color: Road.onEmber,
              ),
            ),
          ),
        ],
        if (working && (phone != null || target.located)) ...[
          const SizedBox(height: 12),
          Padding(
            padding: const EdgeInsets.symmetric(horizontal: 14),
            child: Flex(
              direction: roadLarge(context) ? Axis.vertical : Axis.horizontal,
              mainAxisSize: MainAxisSize.min,
              spacing: 9,
              children: [
                if (phone != null)
                  _half(
                    context,
                    RoadButton(
                      key: const ValueKey('job-call'),
                      label: l10n.roadCall,
                      icon: AppIcons.call,
                      color: road.raised,
                      ink: road.ink,
                      onPressed: () =>
                          ref.read(openExternalProvider)('tel:$phone'),
                    ),
                  ),
                if (target.located)
                  _half(
                    context,
                    RoadButton(
                      key: const ValueKey('job-navigate'),
                      label: l10n.navigateButton,
                      icon: AppIcons.navigate,
                      color: road.raised,
                      ink: road.ink,
                      onPressed: () => chooseNavigation(
                        context,
                        ref,
                        lat: target.lat!,
                        lng: target.lng!,
                      ),
                    ),
                  ),
              ],
            ),
          ),
        ],
        if (sharing)
          Padding(
            padding: const EdgeInsets.fromLTRB(22, 12, 22, 0),
            child: Text(l10n.sharingLocation, style: soft(14)),
          ),
        _Section(
          title: l10n.roadDetails,
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              _stop(context, l10n.sendPickup, job.pickup, job.senderName),
              const SizedBox(height: 14),
              _stop(context, l10n.sendDropoff, job.dropoff, job.recipientName),
              const SizedBox(height: 14),
              Text(
                [
                  packageSizeLabel(l10n, job.size),
                  if (job.description != null) isolate(job.description!),
                  if (job.service != null) isolate(job.service!),
                ].join(' · '),
                style: TextStyle(fontSize: 16, height: 1.5, color: road.ink),
              ),
              if (job.notes != null)
                Text(
                  isolate(job.notes!),
                  style: TextStyle(fontSize: 16, height: 1.5, color: road.ink),
                ),
              if (job.senderPhone == null &&
                  job.status == ShipmentStatus.pending)
                Padding(
                  padding: const EdgeInsets.only(top: 10),
                  child: Text(l10n.jobPhonesAfterTaking, style: soft(14)),
                ),
            ],
          ),
        ),
        if (job.timeline.isNotEmpty)
          _Section(
            title: l10n.roadStages,
            child: StagesTimeline(stages: job.timeline),
          ),
      ],
    );
  }

  Widget _half(BuildContext context, Widget button) =>
      roadLarge(context) ? button : Expanded(child: button);

  Widget _stop(BuildContext context, String label, Place place, String name) {
    final road = Road.of(context);
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Text(
          '$label · ${isolate(name)}',
          style: TextStyle(fontSize: 14, height: 1.5, color: road.soft),
        ),
        Text(
          [
            isolate(place.address),
            if (place.details != null) isolate(place.details!),
          ].join(' · '),
          style: TextStyle(
            fontSize: 16,
            height: 1.5,
            fontWeight: FontWeight.w600,
            color: road.ink,
          ),
        ),
      ],
    );
  }
}

class _OrAlone extends StatelessWidget {
  const _OrAlone({required this.child, this.trailing});

  final Widget child;
  final Widget? trailing;

  @override
  Widget build(BuildContext context) =>
      trailing == null ? child : RoadPair(trailing: trailing!, child: child);
}

class _Section extends StatelessWidget {
  const _Section({required this.title, required this.child});

  final String title;
  final Widget child;

  @override
  Widget build(BuildContext context) => Padding(
    padding: const EdgeInsets.fromLTRB(22, 24, 22, 0),
    child: Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: [
        Semantics(
          header: true,
          child: Text(
            title,
            style: TextStyle(
              fontSize: 19,
              height: 1.5,
              fontWeight: FontWeight.w800,
              color: Road.of(context).ink,
            ),
          ),
        ),
        const SizedBox(height: 8),
        child,
      ],
    ),
  );
}

/// The next step to slide (taking a job is one tap), and under it the ways
/// out: delivered at once, couldn't deliver, giving it back.
class _Bottom extends StatelessWidget {
  const _Bottom({
    required this.job,
    required this.busy,
    required this.onTake,
    required this.onStep,
  });

  final CourierJob job;
  final bool busy;
  final VoidCallback onTake;
  final void Function(JobStep step, {bool ask}) onStep;

  @override
  Widget build(BuildContext context) {
    final road = Road.of(context);
    final l10n = context.l10n;
    final waiting = job.status == ShipmentStatus.pending;
    final steps = job.steps;
    if (!waiting && steps.isEmpty) {
      return SizedBox(height: MediaQuery.paddingOf(context).bottom);
    }
    final next = steps
        .where((s) => s != JobStep.failed && s != JobStep.released)
        .firstOrNull;
    return Material(
      color: road.panel,
      child: SafeArea(
        top: false,
        child: Padding(
          padding: const EdgeInsets.fromLTRB(14, 8, 14, 8),
          child: Column(
            mainAxisSize: MainAxisSize.min,
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: [
              if (waiting)
                RoadButton(
                  key: const ValueKey('job-take'),
                  label: l10n.roadTake,
                  loading: busy,
                  onPressed: onTake,
                )
              else if (next != null)
                RoadSlide(
                  key: ValueKey('job-slide-${next.name}'),
                  label: switch (next) {
                    JobStep.pickedUp => l10n.roadSlidePickedUp,
                    JobStep.onTheWay => l10n.roadSlideOnTheWay,
                    _ => l10n.roadSlideDelivered,
                  },
                  loading: busy,
                  onConfirm: () => onStep(next),
                ),
              if (steps.length > 1)
                Wrap(
                  alignment: WrapAlignment.center,
                  spacing: 4,
                  children: [
                    for (final step in steps)
                      if (step != next)
                        TextButton(
                          key: ValueKey('job-${step.name}'),
                          onPressed: busy
                              ? null
                              : () => onStep(
                                  step,
                                  ask: step == JobStep.delivered,
                                ),
                          style: TextButton.styleFrom(
                            foregroundColor: road.ink,
                            minimumSize: const Size(48, 48),
                          ),
                          child: Text(switch (step) {
                            JobStep.delivered => l10n.stepDelivered,
                            JobStep.failed => l10n.stepFailed,
                            JobStep.released => l10n.stepReleased,
                            _ => '',
                          }),
                        ),
                  ],
                ),
            ],
          ),
        ),
      ),
    );
  }
}

/// The end of a job: the lines drive across, and the cash now in hand.
class _Delivered extends StatelessWidget {
  const _Delivered({required this.job});

  final CourierJob job;

  @override
  Widget build(BuildContext context) {
    final l10n = context.l10n;
    final night = Road.night;
    return RoadBarOver(
      scene: true,
      child: Scaffold(
        key: const ValueKey('job-delivered'),
        backgroundColor: night.ground,
        body: SafeArea(
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: [
              Expanded(
                child: Center(
                  child: SingleChildScrollView(
                    child: Column(
                      children: [
                        RoadLine(
                          color: Road.ember,
                          width: 0.95,
                          minHeight: 112,
                          trailing: const AppIcon(
                            AppIcons.check,
                            size: 56,
                            color: Road.onEmber,
                          ),
                          child: Semantics(
                            header: true,
                            liveRegion: true,
                            child: Text(
                              l10n.roadDeliveredTitle,
                              style: const TextStyle(
                                fontSize: 29,
                                height: 1.4,
                                fontWeight: FontWeight.w800,
                                color: Road.onEmber,
                              ),
                            ),
                          ),
                        ),
                        const SizedBox(height: 10),
                        RoadLine(
                          color: night.bar,
                          width: 0.86,
                          minHeight: 88,
                          delay: 1,
                          child: Text(
                            roadCash(job) == null
                                ? l10n.roadNothingToCollect
                                : l10n.roadDeliveredCash(roadCash(job)!),
                            style: TextStyle(
                              fontSize: 17,
                              height: 1.5,
                              fontWeight: FontWeight.w700,
                              color: night.onBar,
                            ),
                          ),
                        ),
                        const SizedBox(height: 10),
                        RoadLine(
                          color: night.steel,
                          width: 0.7,
                          delay: 2,
                          child: Text(
                            // 302.10 What this one paid, else its number.
                            switch (roadPay(job)) {
                              final pay? => '${l10n.roadPay}: $pay',
                              null => ltrIsolate(job.reference),
                            },
                            style: const TextStyle(
                              fontSize: 22,
                              fontWeight: FontWeight.w800,
                              color: Road.onEmber,
                            ),
                          ),
                        ),
                      ],
                    ),
                  ),
                ),
              ),
              Padding(
                padding: const EdgeInsets.fromLTRB(14, 8, 14, 14),
                child: RoadButton(
                  key: const ValueKey('job-delivered-next'),
                  label: l10n.roadNext,
                  onPressed: () => Navigator.of(context).pop(),
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }
}
