import 'dart:async';

import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';

import '../../../core/api/api_exception.dart';
import '../../../core/api/models/models.dart';
import '../../../core/format/bidi.dart';
import '../../../core/format/dates.dart';
import '../../../core/l10n/l10n.dart';
import '../../../core/services/external_links.dart';
import '../../../core/theme/app_icons.dart';
import '../../../core/theme/palette.dart';
import '../../../core/widgets/common.dart';
import '../data/hs_providers.dart';
import '../data/hs_sharer.dart';
import '../hs_paths.dart';
import '../widgets/hs_map.dart';
import '../widgets/hs_widgets.dart';
import '../widgets/offers_view.dart' show hsNight;
import '../widgets/track_view.dart' show hsReadProvider;
import 'work_screen.dart';

/// 331 One job from a professional's side: the request to offer a price for,
/// then the customer's door, each step on the way to it and the money.
class HsJobScreen extends ConsumerStatefulWidget {
  const HsJobScreen({super.key, required this.id});

  final int id;

  @override
  ConsumerState<HsJobScreen> createState() => _HsJobScreenState();
}

class _HsJobScreenState extends ConsumerState<HsJobScreen> {
  Timer? _look;
  bool _busy = false;
  final _card = GlobalKey();
  double _cardHeight = 340;
  late final _sharer = ref.read(hsSharerProvider);

  @override
  void initState() {
    super.initState();
    ref.listenManual(hsSharerProvider, (_, _) {});
    _look = Timer.periodic(const Duration(seconds: 12), (_) {
      final job = ref.read(hsJobProvider(widget.id)).value;
      if (job == null || job.status.live) _reload();
    });
  }

  @override
  void dispose() {
    _look?.cancel();
    super.dispose();
  }

  void _reload() => ref.invalidate(hsJobProvider(widget.id));
  void _leave() => context.canPop() ? context.pop() : context.go(HsPaths.work);

  Future<void> _move(HsJob job, HsStatus to) async {
    final l10n = context.l10n;
    if (to == HsStatus.done || to == HsStatus.cancelled) {
      final collects =
          to == HsStatus.done &&
          job.payment == HsPayment.cash &&
          (job.price?.amount ?? 0) > 0;
      final sure = await showHsSheet<bool>(
        context,
        (context) => Padding(
          padding: const EdgeInsets.all(16),
          child: Column(
            mainAxisSize: MainAxisSize.min,
            children: [
              HsSheetHead(
                to == HsStatus.cancelled
                    ? l10n.hsGiveBackSure
                    : collects
                    ? l10n.hsCollect(isolate(job.price!.formatted))
                    : l10n.hsFinishSure,
              ),
              const SizedBox(height: 14),
              HsButton(
                label: to == HsStatus.cancelled
                    ? l10n.hsGiveBack
                    : collects
                    ? l10n.hsCollected
                    : l10n.hsStepDone,
                color: to == HsStatus.cancelled ? context.hsInk : null,
                ink: to == HsStatus.cancelled
                    ? context.palette.background
                    : null,
                onTap: () => Navigator.of(context).pop(true),
              ),
            ],
          ),
        ),
      );
      if (sure != true || !mounted) return;
    }
    setState(() => _busy = true);
    try {
      await ref.read(hsApiProvider).move(job.id, to);
    } on Object catch (e) {
      if (mounted) showMessage(context, friendlyError(e));
    } finally {
      if (mounted) {
        _reload();
        ref
          ..invalidate(hsJobsProvider)
          ..invalidate(hsEarningsProvider);
        setState(() => _busy = false);
      }
    }
  }

  void _measure() {
    final box = _card.currentContext?.findRenderObject() as RenderBox?;
    if (box != null && (box.size.height - _cardHeight).abs() > 2) {
      setState(() => _cardHeight = box.size.height);
    }
  }

  @override
  Widget build(BuildContext context) {
    final l10n = context.l10n;
    final loaded = ref.watch(hsJobProvider(widget.id));
    final job = loaded.value;
    _sharer.run(job != null && job.mine && job.status == HsStatus.onTheWay);
    if (job == null || loaded.hasError && !job.status.live) {
      return Scaffold(
        body: SafeArea(
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Padding(
                padding: const EdgeInsets.fromLTRB(16, 4, 16, 0),
                child: HsRound(
                  icon: AppIcons.back,
                  label: l10n.back,
                  onTap: _leave,
                ),
              ),
              Expanded(
                child: loaded.hasError
                    ? ErrorView(error: loaded.error!, onRetry: _reload)
                    : const LoadingView(),
              ),
            ],
          ),
        ),
      );
    }
    if (job.mine && !job.status.busy) {
      return _Over(job: job, onBack: _leave);
    }
    WidgetsBinding.instance.addPostFrameCallback((_) {
      if (mounted) _measure();
    });
    final p = context.palette;
    final me = ref.watch(hsMeProvider).value?.me;
    final top = MediaQuery.paddingOf(context).top;
    return ValueListenableBuilder<HsPoint?>(
      valueListenable: _sharer.at,
      builder: (context, seen, _) {
        final door = job.place.at;
        final from = seen ?? me?.base;
        final coming =
            !job.mine ||
            job.status == HsStatus.chosen ||
            job.status == HsStatus.onTheWay;
        final road = from == null || !coming
            ? null
            : ref.watch(
                // Asked again only after a good part of the way.
                hsRoadProvider((_rounded(from), door)),
              ).value;
        return Scaffold(
          body: Stack(
            children: [
              Positioned.fill(
                child: HsMap(
                  focus: [door, if (coming) ?from],
                  padding: EdgeInsets.fromLTRB(
                    56,
                    top + 70,
                    56,
                    _cardHeight + 46,
                  ),
                  home: door,
                  road: !coming || from == null
                      ? const []
                      : road?.points ?? [from, door],
                  straight: road == null,
                  live: me == null || from == null || !coming
                      ? null
                      : (pro: me.pro, at: from, near: true),
                  credit: Alignment(0, -1 + (top + 8) / 400),
                ),
              ),
              Positioned(
                top: top + 4,
                left: 16,
                right: 16,
                child: Row(
                  children: [
                    HsRound(
                      icon: AppIcons.back,
                      label: l10n.back,
                      color: p.background,
                      onTap: _leave,
                    ),
                    const Spacer(),
                    if (job.mine)
                      HsRound(
                        icon: HsIcons.way,
                        label: l10n.hsDirections,
                        color: p.background,
                        onTap: () => ref.read(openExternalProvider)(
                          'https://www.google.com/maps/dir/?api=1'
                          '&destination=${door.lat},${door.lng}',
                        ),
                      ),
                  ],
                ),
              ),
              Positioned(
                left: 10,
                right: 10,
                bottom: endRoom(context, 10),
                child: ConstrainedBox(
                  key: _card,
                  constraints: BoxConstraints(
                    maxHeight: MediaQuery.sizeOf(context).height * 0.72,
                  ),
                  child: Material(
                    color: job.mine
                        ? Colors.black
                        : p.isDark
                        ? p.surface
                        : p.background,
                    borderRadius: BorderRadius.circular(hsSheet),
                    clipBehavior: Clip.antiAlias,
                    child: SingleChildScrollView(
                      padding: const EdgeInsets.all(18),
                      child: job.mine
                          ? _Steps(
                              job: job,
                              busy: _busy,
                              onMove: (to) => _move(job, to),
                            )
                          : HsJobCard(
                              job: job,
                              onDone: () {
                                _reload();
                              },
                            ),
                    ),
                  ),
                ),
              ),
            ],
          ),
        );
      },
    );
  }

  /// Within about 300 metres, so a short move asks for no new streets.
  static HsPoint _rounded(HsPoint at) => (
    lat: (at.lat * 300).roundToDouble() / 300,
    lng: (at.lng * 300).roundToDouble() / 300,
  );
}

/// Whose job it is, where, and what comes next.
class _Steps extends ConsumerWidget {
  const _Steps({required this.job, required this.busy, required this.onMove});

  final HsJob job;
  final bool busy;
  final ValueChanged<HsStatus> onMove;

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final l10n = context.l10n;
    const white = Colors.white, quiet = Color(0xFFAEAEB2);
    final (label, next) = switch (job.status) {
      HsStatus.chosen => (l10n.hsGo, HsStatus.onTheWay),
      HsStatus.onTheWay => (l10n.hsIAmThere, HsStatus.arrived),
      HsStatus.arrived => (l10n.hsStart, HsStatus.working),
      _ => (l10n.hsStepDone, HsStatus.done),
    };
    final read = ref.watch(hsReadProvider)[job.id] ?? 0;
    final address = [
      ?job.place.address,
      ?job.place.details,
    ].where((t) => t.isNotEmpty).join('، ');
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Row(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(job.customer ?? '', style: hsBig(context, 26, white)),
                  Text(
                    [?job.service?.name, job.problem].join(' · '),
                    style: const TextStyle(
                      fontSize: 16,
                      height: 1.4,
                      color: quiet,
                    ),
                  ),
                ],
              ),
            ),
            const SizedBox(width: 12),
            if (job.warrantyOf != null)
              Flexible(
                child: Text(
                  l10n.hsWarrantyJob,
                  textAlign: TextAlign.end,
                  style: const TextStyle(
                    fontSize: 15,
                    fontWeight: FontWeight.w700,
                    color: white,
                  ),
                ),
              )
            else if (job.price case final price?)
              Text(price.formatted, style: hsBig(context, 24, white)),
          ],
        ),
        const SizedBox(height: 10),
        Row(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            const AppIcon(HsIcons.place, size: 22, filled: true, color: quiet),
            const SizedBox(width: 8),
            Expanded(
              child: Text(
                address,
                style: const TextStyle(
                  fontSize: 17,
                  height: 1.4,
                  fontWeight: FontWeight.w600,
                  color: white,
                ),
              ),
            ),
          ],
        ),
        if (job.at != null) ...[
          const SizedBox(height: 6),
          Row(
            children: [
              const AppIcon(HsIcons.time, size: 22, filled: true, color: quiet),
              const SizedBox(width: 8),
              Expanded(
                child: Text(
                  dayAndTime(job.at!),
                  style: const TextStyle(
                    fontSize: 17,
                    fontWeight: FontWeight.w600,
                    color: white,
                  ),
                ),
              ),
            ],
          ),
        ],
        if (job.note case final note? when note.isNotEmpty) ...[
          const SizedBox(height: 8),
          Text(
            note,
            style: const TextStyle(fontSize: 16, height: 1.45, color: quiet),
          ),
        ],
        if (job.photos.isNotEmpty) ...[
          const SizedBox(height: 12),
          HsPhotos(job.photos, height: 110),
        ],
        const SizedBox(height: 16),
        HsButton(
          label: label,
          busy: busy,
          onTap: () => onMove(next),
        ),
        const SizedBox(height: 10),
        Row(
          children: [
            if (job.customerPhone case final phone?) ...[
              Expanded(
                child: HsButton(
                  label: l10n.call,
                  icon: HsIcons.call,
                  color: white,
                  ink: Colors.black,
                  onTap: () => openHsPhone(ref, phone),
                ),
              ),
              const SizedBox(width: 10),
            ],
            Badge(
              isLabelVisible: (job.lastMessageId ?? 0) > read,
              smallSize: 14,
              backgroundColor: context.palette.primary,
              child: HsRound(
                icon: HsIcons.message,
                label: l10n.hsMessage,
                size: 58,
                color: hsNight,
                ink: white,
                onTap: () => context.push(HsPaths.messages(job.id)),
              ),
            ),
          ],
        ),
        if (job.status == HsStatus.chosen || job.status == HsStatus.onTheWay)
          Center(
            child: HsPress(
              onTap: busy ? null : () => onMove(HsStatus.cancelled),
              child: Padding(
                padding: const EdgeInsets.fromLTRB(20, 14, 20, 2),
                child: Text(
                  l10n.hsGiveBack,
                  style: const TextStyle(
                    fontSize: 15.5,
                    fontWeight: FontWeight.w600,
                    color: quiet,
                  ),
                ),
              ),
            ),
          ),
      ],
    );
  }
}

/// A job of theirs that is over: what it left them, and how it was rated.
class _Over extends StatelessWidget {
  const _Over({required this.job, required this.onBack});

  final HsJob job;
  final VoidCallback onBack;

  @override
  Widget build(BuildContext context) {
    final p = context.palette;
    final l10n = context.l10n;
    final done = job.status == HsStatus.done;
    final quiet = TextStyle(
      fontSize: 16,
      height: 1.5,
      color: p.textSecondary,
    );
    return Scaffold(
      body: ListView(
        padding: EdgeInsets.fromLTRB(
          16,
          MediaQuery.paddingOf(context).top + 4,
          16,
          endRoom(context, 24),
        ),
        children: [
          Align(
            alignment: AlignmentDirectional.centerStart,
            child: HsRound(
              icon: AppIcons.back,
              label: l10n.back,
              onTap: onBack,
            ),
          ),
          const SizedBox(height: 24),
          Text(
            done ? l10n.hsYours : l10n.hsCancelled,
            style: hsBig(context, done ? 20 : 34),
          ),
          if (done && job.yours != null)
            FittedBox(
              fit: BoxFit.scaleDown,
              alignment: AlignmentDirectional.centerStart,
              child: Text(job.yours!.formatted, style: hsBig(context, 64)),
            ),
          const SizedBox(height: 6),
          Text(
            [
              ?job.customer,
              ?job.service?.name,
              job.problem,
              job.reference,
            ].join(' · '),
            style: quiet,
          ),
          const SizedBox(height: 18),
          if (done)
            Container(
              padding: const EdgeInsets.all(20),
              decoration: BoxDecoration(
                color: context.hsGrey,
                borderRadius: BorderRadius.circular(hsCard),
              ),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  if (job.price case final price?)
                    Text(
                      '${isolate(price.formatted)} · ${job.paid
                          ? l10n.hsPaid
                          : l10n.hsNotPaid}',
                      style: hsBig(context, 18),
                    ),
                  const SizedBox(height: 4),
                  if (job.stars case final stars?) ...[
                    HsStars((average: stars.toDouble(), count: 1), size: 18),
                    if (job.review case final review? when review.isNotEmpty)
                      Text(review, style: quiet),
                  ] else
                    Text(l10n.hsNotRated, style: quiet),
                ],
              ),
            ),
        ],
      ),
    );
  }
}
