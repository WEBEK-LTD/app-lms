import 'dart:async';
import 'dart:math' as math;

import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';

import '../../../core/api/api_exception.dart';
import '../../../core/api/models/models.dart';
import '../../../core/auth/auth_controller.dart';
import '../../../core/format/bidi.dart';
import '../../../core/format/dates.dart';
import '../../../core/l10n/l10n.dart';
import '../../../core/services/external_links.dart';
import '../../../core/theme/palette.dart';
import '../../../core/widgets/common.dart';
import '../../real_estate/widgets/listing_widgets.dart' show SignInPrompt;
import '../data/hs_providers.dart';
import '../hs_paths.dart';
import '../widgets/hs_map.dart';
import '../widgets/hs_widgets.dart';
import '../widgets/offer_sheet.dart';

/// 331 The professional's day: where they work from and how far they go, the
/// requests around them, and the job they are on. Someone who isn't one yet
/// applies from here.
class HsWorkScreen extends ConsumerWidget {
  const HsWorkScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final l10n = context.l10n;
    final signedIn = ref.watch(
      authControllerProvider.select((s) => s.isSignedIn),
    );
    if (!signedIn) {
      return Scaffold(
        body: SafeArea(
          child: SignInPrompt(
            icon: HsIcons.tools,
            title: l10n.hsJoinTitle,
            message: l10n.hsJoinText,
            from: HsPaths.work,
          ),
        ),
      );
    }
    final answer = ref.watch(hsMeProvider);
    final value = answer.value;
    if (value == null) {
      return Scaffold(
        body: answer.hasError
            ? ErrorView(
                error: answer.error!,
                onRetry: () => ref.invalidate(hsMeProvider),
              )
            : const LoadingView(),
      );
    }
    final me = value.me;
    return me != null && me.active ? _Work(me: me) : _NotYet(answer: value);
  }
}

/// Before the work: applying, waiting to be checked, or why not.
class _NotYet extends ConsumerWidget {
  const _NotYet({required this.answer});

  final HsMeAnswer answer;

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final p = context.palette;
    final l10n = context.l10n;
    final me = answer.me;
    final (title, text) = switch (me?.status) {
      null when answer.canJoin => (l10n.hsJoinTitle, l10n.hsJoinText),
      null => (l10n.hsJoinClosed, l10n.hsJoinClosedText),
      HsProStatus.refused => (l10n.hsRefused, me?.reason ?? l10n.hsRefusedText),
      HsProStatus.paused => (l10n.hsPaused, l10n.hsPausedText),
      _ => (l10n.hsWaiting, l10n.hsWaitingText),
    };
    final phone = ref.watch(hsConfigProvider.select((c) => c.phone));
    return Scaffold(
      body: RefreshIndicator(
        onRefresh: () => ref.refresh(hsMeProvider.future),
        child: ListView(
          padding: EdgeInsets.fromLTRB(
            20,
            MediaQuery.paddingOf(context).top + 20,
            20,
            endRoom(context, 24),
          ),
          children: [
            if (me != null)
              Align(
                alignment: AlignmentDirectional.centerStart,
                child: HsFace.of(me.pro, size: 112, radius: 40),
              )
            else
              AppNetworkImage(
                url: ref
                    .watch(hsFrontProvider)
                    .value
                    ?.services
                    .map((s) => s.image)
                    .nonNulls
                    .firstOrNull,
                width: double.infinity,
                height: 220,
                radius: hsCard,
                placeholderIcon: HsIcons.tools,
              ),
            const SizedBox(height: 22),
            Text(title, style: hsBig(context, 34)),
            const SizedBox(height: 10),
            Text(
              text,
              style: TextStyle(
                fontSize: 18,
                height: 1.5,
                color: p.textSecondary,
              ),
            ),
            const SizedBox(height: 28),
            if (me == null && answer.canJoin ||
                me?.status == HsProStatus.refused)
              HsButton(
                label: me == null ? l10n.hsJoin : l10n.hsJoinAgain,
                onTap: () => context.push(HsPaths.join),
              )
            else if (phone != null)
              HsButton(
                label: l10n.hsCallCompany,
                icon: HsIcons.call,
                color: context.hsInk,
                ink: p.background,
                onTap: () => openHsPhone(ref, phone),
              ),
          ],
        ),
      ),
    );
  }
}

class _Work extends ConsumerStatefulWidget {
  const _Work({required this.me});

  final HsMe me;

  @override
  ConsumerState<_Work> createState() => _WorkState();
}

class _WorkState extends ConsumerState<_Work> {
  Timer? _look;
  int? _chosen;
  bool _turning = false;
  final _card = GlobalKey();
  double _cardHeight = 320;

  @override
  void initState() {
    super.initState();
    _look = Timer.periodic(
      const Duration(seconds: 12),
      (_) => ref.invalidate(hsJobsProvider),
    );
  }

  @override
  void dispose() {
    _look?.cancel();
    super.dispose();
  }

  Future<void> _turn(bool on) async {
    setState(() => _turning = true);
    try {
      await ref.read(hsApiProvider).changeMe(online: on);
      ref.invalidate(hsMeProvider);
      await ref.read(hsMeProvider.future);
    } on Object catch (e) {
      if (mounted) showMessage(context, friendlyError(e));
    } finally {
      if (mounted) setState(() => _turning = false);
    }
  }

  void _measure() {
    final box = _card.currentContext?.findRenderObject() as RenderBox?;
    if (box != null && (box.size.height - _cardHeight).abs() > 2) {
      setState(() => _cardHeight = box.size.height);
    }
  }

  /// The corners of how far they go.
  List<HsPoint> get _reach {
    final me = widget.me;
    final up = me.radiusKm / 111.32;
    final side = up / math.max(0.2, math.cos(me.base.lat * math.pi / 180));
    return [
      (lat: me.base.lat + up, lng: me.base.lng),
      (lat: me.base.lat - up, lng: me.base.lng),
      (lat: me.base.lat, lng: me.base.lng + side),
      (lat: me.base.lat, lng: me.base.lng - side),
    ];
  }

  @override
  Widget build(BuildContext context) {
    WidgetsBinding.instance.addPostFrameCallback((_) {
      if (mounted) _measure();
    });
    final p = context.palette;
    final l10n = context.l10n;
    final me = widget.me;
    final jobs = ref.watch(hsJobsProvider).value;
    final near = jobs?.near ?? const <HsJob>[];
    final shown =
        near.where((j) => j.id == _chosen).firstOrNull ?? near.firstOrNull;
    final at = shown == null ? 0 : near.indexOf(shown);
    final on = me.pro.online;
    final top = MediaQuery.paddingOf(context).top;
    void choose(int step) =>
        setState(() => _chosen = near[(at + step) % near.length].id);
    return Scaffold(
      body: Stack(
        children: [
          Positioned.fill(
            child: HsMap(
              centre: me.base,
              radiusKm: me.radiusKm,
              focus: _reach,
              padding: EdgeInsets.fromLTRB(20, top + 70, 20, _cardHeight + 24),
              pins: [(pro: me.pro, at: me.base, near: true)],
              spots: [
                for (final job in near)
                  (id: job.id, at: job.place.at, lit: job.id == shown?.id),
              ],
              onSpot: (id) => setState(() => _chosen = id),
              credit: const Alignment(0, -1),
            ),
          ),
          Positioned(
            top: top + 8,
            left: 16,
            right: 16,
            child: Row(
              children: [
                Expanded(
                  child: Align(
                    alignment: AlignmentDirectional.centerStart,
                    child: Semantics(
                      toggled: on,
                      child: HsPress(
                        onTap: _turning ? null : () => _turn(!on),
                        child: AnimatedContainer(
                          duration: hsTime(context, 250),
                          constraints: const BoxConstraints(minHeight: 50),
                          padding: const EdgeInsets.symmetric(horizontal: 20),
                          decoration: BoxDecoration(
                            color: on ? Colors.black : p.background,
                            borderRadius: BorderRadius.circular(25),
                          ),
                          child: Row(
                            mainAxisSize: MainAxisSize.min,
                            children: [
                              Container(
                                width: 11,
                                height: 11,
                                decoration: BoxDecoration(
                                  shape: BoxShape.circle,
                                  color: on
                                      ? const Color(0xFF34C759)
                                      : p.textSecondary,
                                ),
                              ),
                              const SizedBox(width: 10),
                              Flexible(
                                child: Text(
                                  on ? l10n.hsOnline : l10n.hsOffline,
                                  style: TextStyle(
                                    fontSize: 17,
                                    fontWeight: FontWeight.w700,
                                    color: on ? Colors.white : context.hsInk,
                                  ),
                                ),
                              ),
                            ],
                          ),
                        ),
                      ),
                    ),
                  ),
                ),
                const SizedBox(width: 10),
                HsRound(
                  icon: HsIcons.area,
                  label: l10n.hsWorkArea,
                  color: p.background,
                  size: 50,
                  onTap: () => context.push(HsPaths.area),
                ),
                const SizedBox(width: 10),
                HsPress(
                  label: l10n.hsMyPage,
                  onTap: () => context.push(HsPaths.me),
                  child: Container(
                    padding: const EdgeInsets.all(3),
                    decoration: BoxDecoration(
                      color: p.background,
                      shape: BoxShape.circle,
                    ),
                    child: HsFace.of(me.pro, size: 44, radius: 22),
                  ),
                ),
              ],
            ),
          ),
          Positioned(
            left: 10,
            right: 10,
            bottom: endRoom(context, 10),
            child: Column(
              key: _card,
              mainAxisSize: MainAxisSize.min,
              children: [
                for (final job in (jobs?.jobs ?? const <HsJob>[]).take(2))
                  Padding(
                    padding: const EdgeInsets.only(bottom: 8),
                    child: HsJobBar(job: job),
                  ),
                GestureDetector(
                  onHorizontalDragEnd: near.length < 2
                      ? null
                      : (d) {
                          final side =
                              Directionality.of(context) == TextDirection.rtl
                              ? 1
                              : -1;
                          final v = d.primaryVelocity ?? 0;
                          if (v.abs() > 120) {
                            choose(v.sign.toInt() * side + near.length);
                          }
                        },
                  child: Container(
                    width: double.infinity,
                    padding: const EdgeInsets.all(18),
                    decoration: BoxDecoration(
                      color: p.isDark ? p.surface : p.background,
                      borderRadius: BorderRadius.circular(hsSheet),
                      boxShadow: const [
                        BoxShadow(color: Color(0x26000000), blurRadius: 30),
                      ],
                    ),
                    child: AnimatedSize(
                      duration: hsTime(context, 300),
                      curve: hsEase,
                      alignment: Alignment.topCenter,
                      child: shown == null
                          ? _Nothing(on: on, loading: jobs == null)
                          : Column(
                              children: [
                                HsJobCard(key: ValueKey(shown.id), job: shown),
                                if (near.length > 1) ...[
                                  const SizedBox(height: 12),
                                  Row(
                                    mainAxisAlignment: MainAxisAlignment.center,
                                    children: [
                                      for (
                                        var i = 0;
                                        i < math.min(near.length, 12);
                                        i++
                                      )
                                        Container(
                                          width: 7,
                                          height: 7,
                                          margin: const EdgeInsets.symmetric(
                                            horizontal: 3,
                                          ),
                                          decoration: BoxDecoration(
                                            shape: BoxShape.circle,
                                            color: i == at
                                                ? context.hsInk
                                                : p.textSecondary.withValues(
                                                    alpha: 0.35,
                                                  ),
                                          ),
                                        ),
                                    ],
                                  ),
                                ],
                              ],
                            ),
                    ),
                  ),
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }
}

class _Nothing extends StatelessWidget {
  const _Nothing({required this.on, required this.loading});

  final bool on;
  final bool loading;

  @override
  Widget build(BuildContext context) => Column(
    crossAxisAlignment: CrossAxisAlignment.start,
    children: [
      Text(
        loading
            ? '…'
            : on
            ? context.l10n.hsNoneNear
            : context.l10n.hsYouAreOff,
        style: hsBig(context, 22),
      ),
      const SizedBox(height: 4),
      Text(
        on ? context.l10n.hsNoneNearText : context.l10n.hsYouAreOffText,
        style: TextStyle(
          fontSize: 16,
          height: 1.45,
          color: context.palette.textSecondary,
        ),
      ),
    ],
  );
}

/// A request near a professional, and their price for it.
class HsJobCard extends ConsumerWidget {
  const HsJobCard({super.key, required this.job, this.onDone});

  final HsJob job;

  /// Told when the request is passed on or given a price.
  final VoidCallback? onDone;

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final p = context.palette;
    final l10n = context.l10n;
    final offer = job.offer;
    final quiet = TextStyle(fontSize: 16, height: 1.45, color: p.textSecondary);
    Future<void> act(Future<void> Function() what) async {
      try {
        await what();
      } on Object catch (e) {
        if (context.mounted) showMessage(context, friendlyError(e));
      }
      ref.invalidate(hsJobsProvider);
      onDone?.call();
    }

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
                  if (job.askedForYou)
                    Text(
                      l10n.hsAskedForYou,
                      style: TextStyle(
                        fontSize: 15,
                        fontWeight: FontWeight.w700,
                        color: p.primary,
                      ),
                    ),
                  Text(
                    job.problem,
                    maxLines: 3,
                    overflow: TextOverflow.ellipsis,
                    style: hsBig(context, 24),
                  ),
                  Text(
                    [
                      ?job.service?.name,
                      job.at == null ? l10n.hsNow : dayAndTime(job.at!),
                    ].join(' · '),
                    style: quiet,
                  ),
                ],
              ),
            ),
            if (job.distanceKm case final km?) ...[
              const SizedBox(width: 12),
              Column(
                crossAxisAlignment: CrossAxisAlignment.end,
                children: [
                  Text(hsDistance(l10n, km), style: hsBig(context, 24)),
                  if (job.minutes case final minutes?)
                    Text(hsTakes(l10n, minutes), style: quiet),
                ],
              ),
            ],
          ],
        ),
        if (job.note case final note? when note.isNotEmpty) ...[
          const SizedBox(height: 6),
          Text(
            note,
            maxLines: 4,
            overflow: TextOverflow.ellipsis,
            style: quiet,
          ),
        ],
        if (job.photos.isNotEmpty) ...[
          const SizedBox(height: 12),
          HsPhotos(job.photos, height: 120),
        ],
        const SizedBox(height: 16),
        Row(
          children: [
            Expanded(
              child: HsButton(
                label: offer == null
                    ? l10n.hsSendPrice
                    : l10n.hsYourPriceIs(isolate(offer.price.formatted)),
                color: offer == null ? null : context.hsInk,
                ink: offer == null ? null : p.background,
                onTap: () async {
                  final sent = await showHsSheet<HsJob>(
                    context,
                    (_) => HsOfferSheet(job: job),
                  );
                  if (sent == null || !context.mounted) return;
                  showMessage(context, l10n.hsPriceSent);
                  onDone?.call();
                },
              ),
            ),
            const SizedBox(width: 10),
            HsRound(
              icon: HsIcons.close,
              label: offer == null ? l10n.hsPass : l10n.hsWithdraw,
              size: 58,
              onTap: () => act(
                () => offer == null
                    ? ref.read(hsApiProvider).pass(job.id)
                    : ref.read(hsApiProvider).withdraw(job.id),
              ),
            ),
          ],
        ),
      ],
    );
  }
}

/// A job of theirs, seen from the map.
class HsJobBar extends StatelessWidget {
  const HsJobBar({super.key, required this.job});

  final HsJob job;

  @override
  Widget build(BuildContext context) {
    final l10n = context.l10n;
    return HsPress(
      onTap: () => context.push(HsPaths.job(job.id)),
      child: Container(
        constraints: const BoxConstraints(minHeight: 66),
        padding: const EdgeInsetsDirectional.fromSTEB(10, 9, 20, 9),
        decoration: BoxDecoration(
          color: Colors.black,
          borderRadius: BorderRadius.circular(33),
          border: context.palette.isDark
              ? Border.all(color: const Color(0xFF2C2C2E))
              : null,
        ),
        child: Row(
          children: [
            AppNetworkImage(
              url: job.service?.image,
              seed: job.service?.id ?? 0,
              width: 48,
              height: 48,
              radius: 24,
              placeholderIcon: HsIcons.tools,
            ),
            const SizedBox(width: 12),
            Expanded(
              child: Column(
                mainAxisAlignment: MainAxisAlignment.center,
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    job.customer ?? job.problem,
                    maxLines: 1,
                    overflow: TextOverflow.ellipsis,
                    style: const TextStyle(
                      fontSize: 17,
                      height: 1.3,
                      fontWeight: FontWeight.w700,
                      color: Colors.white,
                    ),
                  ),
                  Text(
                    job.at == null ? job.problem : dayAndTime(job.at!),
                    maxLines: 1,
                    overflow: TextOverflow.ellipsis,
                    style: const TextStyle(
                      fontSize: 14.5,
                      height: 1.3,
                      color: Color(0xFFAEAEB2),
                    ),
                  ),
                ],
              ),
            ),
            const SizedBox(width: 10),
            Text(
              hsStepNow(l10n, job.status),
              style: const TextStyle(
                fontSize: 15,
                fontWeight: FontWeight.w700,
                color: Colors.white,
              ),
            ),
          ],
        ),
      ),
    );
  }
}

/// Where a job of theirs is, in a word or two.
String hsStepNow(AppLocalizations l10n, HsStatus status) => switch (status) {
  HsStatus.chosen => l10n.hsStepNew,
  HsStatus.onTheWay => l10n.hsStepWay,
  HsStatus.arrived => l10n.hsStepThere,
  HsStatus.working => l10n.hsStepWorking,
  HsStatus.done => l10n.hsDone,
  _ => l10n.hsCancelled,
};

/// Calls someone.
void openHsPhone(WidgetRef ref, String phone) => ref.read(openExternalProvider)(
  'tel:${phone.replaceAll(RegExp(r'[^0-9+]'), '')}',
);
