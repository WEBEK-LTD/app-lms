import 'dart:async';

import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';

import '../../../core/api/models/models.dart';
import '../../../core/format/dates.dart';
import '../../../core/gate/app_gate.dart';
import '../../../core/l10n/l10n.dart';
import '../../../core/routing/paths.dart';
import '../../../core/theme/app_icons.dart';
import '../../../core/theme/palette.dart';
import '../../../core/widgets/common.dart';
import '../data/lives.dart';

/// 289.17 The red of "Live now": the app's own, flat (no glow).
Color liveRed(BuildContext context) => context.palette.danger;

/// 289.17 The small red dot of a live. It breathes softly (its opacity,
/// never a glow); still when the phone asks for less motion.
class LiveDot extends StatefulWidget {
  const LiveDot({super.key, this.size = 7, this.color});

  final double size;
  final Color? color;

  @override
  State<LiveDot> createState() => _LiveDotState();
}

class _LiveDotState extends State<LiveDot> with SingleTickerProviderStateMixin {
  late final AnimationController _beat = AnimationController(
    vsync: this,
    duration: const Duration(milliseconds: 1400),
  );

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    if (MediaQuery.disableAnimationsOf(context)) {
      _beat.stop();
      _beat.value = 1;
    } else if (!_beat.isAnimating) {
      _beat.repeat(reverse: true);
    }
  }

  @override
  void dispose() {
    _beat.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final dot = DecoratedBox(
      decoration: BoxDecoration(
        color: widget.color ?? liveRed(context),
        shape: BoxShape.circle,
      ),
      child: SizedBox.square(dimension: widget.size),
    );
    return FadeTransition(
      opacity: Tween<double>(
        begin: 0.35,
        end: 1,
      ).animate(CurvedAnimation(parent: _beat, curve: Curves.easeInOut)),
      child: dot,
    );
  }
}

/// 289.17 "Live now": the dot and the words, in the live's red; [onVideo]
/// on the video itself (a dark chip).
class LiveNowBadge extends StatelessWidget {
  const LiveNowBadge({super.key, this.onVideo = false});

  final bool onVideo;

  @override
  Widget build(BuildContext context) {
    final red = liveRed(context);
    return DecoratedBox(
      key: const ValueKey('live-now-badge'),
      decoration: BoxDecoration(
        color: onVideo
            ? Colors.black.withValues(alpha: 0.62)
            : red.withValues(alpha: 0.1),
        borderRadius: BorderRadius.circular(999),
      ),
      child: Padding(
        padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 5),
        child: Row(
          mainAxisSize: MainAxisSize.min,
          children: [
            LiveDot(color: onVideo ? const Color(0xFFFF4D44) : red),
            const SizedBox(width: 6),
            Text(
              context.l10n.shopLiveNowBadge,
              style: TextStyle(
                fontSize: 12,
                fontWeight: FontWeight.w800,
                letterSpacing: 0.2,
                color: onVideo ? Colors.white : red,
              ),
            ),
          ],
        ),
      ),
    );
  }
}

/// 289.17 The time left before a live: days, hours, minutes and seconds in
/// boxes, each number sliding in as it changes. Once its planned start
/// passed it says the live starts soon: it starts when the owner goes live
/// (its screen reads it again shortly).
class LiveCountdown extends StatefulWidget {
  const LiveCountdown({super.key, required this.startsAt, this.now});

  final DateTime startsAt;

  /// The clock (tests); null: the phone's.
  final DateTime Function()? now;

  @override
  State<LiveCountdown> createState() => _LiveCountdownState();
}

class _LiveCountdownState extends State<LiveCountdown> {
  Timer? _tick;

  DateTime _now() => (widget.now ?? DateTime.now)();

  @override
  void initState() {
    super.initState();
    _tick = Timer.periodic(const Duration(seconds: 1), (_) {
      if (mounted) setState(() {});
    });
  }

  @override
  void dispose() {
    _tick?.cancel();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final l10n = context.l10n;
    final p = context.palette;
    final left = widget.startsAt.difference(_now());
    if (left <= Duration.zero) {
      return Text(
        l10n.shopLiveStartingSoon,
        key: const ValueKey('live-starting-soon'),
        textAlign: TextAlign.center,
        style: TextStyle(
          fontSize: 15,
          fontWeight: FontWeight.w700,
          color: p.text,
        ),
      );
    }
    final parts = [
      (left.inDays, l10n.shopLiveUnitDays),
      (left.inHours % 24, l10n.shopLiveUnitHours),
      (left.inMinutes % 60, l10n.shopLiveUnitMinutes),
      (left.inSeconds % 60, l10n.shopLiveUnitSeconds),
    ];
    return Semantics(
      label: l10n.shopLiveStartsAt(whenLabel(widget.startsAt)),
      excludeSemantics: true,
      child: Row(
        key: const ValueKey('live-countdown'),
        mainAxisAlignment: MainAxisAlignment.center,
        textDirection: TextDirection.ltr,
        children: [
          for (final (i, (value, unit)) in parts.indexed) ...[
            if (i > 0) const SizedBox(width: 8),
            _Unit(value: value, unit: unit),
          ],
        ],
      ),
    );
  }
}

class _Unit extends StatelessWidget {
  const _Unit({required this.value, required this.unit});

  final int value;
  final String unit;

  @override
  Widget build(BuildContext context) {
    final p = context.palette;
    final digits = value.toString().padLeft(2, '0');
    return Container(
      width: 64,
      padding: const EdgeInsets.symmetric(vertical: 10),
      decoration: BoxDecoration(
        color: p.surface,
        borderRadius: BorderRadius.circular(14),
        border: Border.all(color: p.border),
      ),
      child: Column(
        mainAxisSize: MainAxisSize.min,
        children: [
          ClipRect(
            child: AnimatedSwitcher(
              duration: MediaQuery.disableAnimationsOf(context)
                  ? Duration.zero
                  : const Duration(milliseconds: 280),
              switchInCurve: Curves.easeOutCubic,
              switchOutCurve: Curves.easeInCubic,
              transitionBuilder: (child, animation) => SlideTransition(
                position: Tween<Offset>(
                  begin: const Offset(0, 0.45),
                  end: Offset.zero,
                ).animate(animation),
                child: FadeTransition(opacity: animation, child: child),
              ),
              child: Text(
                digits,
                key: ValueKey(digits),
                style: TextStyle(
                  fontSize: 24,
                  fontWeight: FontWeight.w800,
                  height: 1.15,
                  color: p.text,
                  fontFeatures: const [FontFeature.tabularFigures()],
                ),
              ),
            ),
          ),
          const SizedBox(height: 2),
          Text(
            unit,
            maxLines: 1,
            overflow: TextOverflow.ellipsis,
            style: TextStyle(fontSize: 11.5, color: p.textSecondary),
          ),
        ],
      ),
    );
  }
}

/// 289.17 The `live_shopping` element: the live on now ("Live now", its
/// title, Watch), else the next one (when it starts, or that it starts soon
/// once its planned start passed), opening the live's screen; nothing while
/// the shop has none on or planned (a cancelled live isn't shown). Read
/// again every minute while it shows, so a live that starts or ends shows
/// as it does.
class StudioLiveBanner extends ConsumerStatefulWidget {
  const StudioLiveBanner({super.key, this.title, this.color});

  /// The element's own title; null: the live's own.
  final String? title;
  final Color? color;

  /// Whether it shows: a store with a live on now or planned.
  static bool shows(WidgetRef ref) =>
      ref.watch(appConfigProvider).store != null &&
      ref.watch(featuredLiveProvider) != null;

  @override
  ConsumerState<StudioLiveBanner> createState() => _StudioLiveBannerState();
}

class _StudioLiveBannerState extends ConsumerState<StudioLiveBanner> {
  Timer? _refresh;

  @override
  void initState() {
    super.initState();
    _refresh = Timer.periodic(const Duration(minutes: 1), (_) {
      if (mounted) ref.invalidate(storeLivesProvider);
    });
  }

  @override
  void dispose() {
    _refresh?.cancel();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final live = ref.watch(featuredLiveProvider);
    if (live == null) return const SizedBox.shrink();
    final p = context.palette;
    final l10n = context.l10n;
    final ink = widget.color ?? p.text;
    final on = live.status == ShopLiveStatus.live;
    final given = (widget.title ?? '').trim();
    final heading = given.isNotEmpty
        ? given
        : (live.title.trim().isNotEmpty ? live.title : l10n.shopLiveTitle);
    return Material(
      key: ValueKey('studio-live-${live.id}'),
      color: p.surface,
      shape: RoundedRectangleBorder(
        borderRadius: BorderRadius.circular(16),
        side: BorderSide(color: p.border),
      ),
      clipBehavior: Clip.antiAlias,
      child: InkWell(
        onTap: () => context.push(Paths.shopLive(live.id)),
        child: Padding(
          padding: const EdgeInsets.all(12),
          child: Row(
            children: [
              ExcludeSemantics(
                child: ClipRRect(
                  borderRadius: BorderRadius.circular(12),
                  child: SizedBox.square(
                    dimension: 64,
                    child: live.coverUrl != null
                        ? AppNetworkImage(
                            url: live.coverUrl,
                            seed: live.id,
                            placeholderIcon: AppIcons.live,
                          )
                        : ColoredBox(
                            color: p.surfaceMuted,
                            child: Center(
                              child: AppIcon(
                                AppIcons.live,
                                size: 28,
                                color: p.textSecondary,
                              ),
                            ),
                          ),
                  ),
                ),
              ),
              const SizedBox(width: 14),
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  mainAxisSize: MainAxisSize.min,
                  children: [
                    AnimatedSwitcher(
                      duration: const Duration(milliseconds: 240),
                      child: on
                          ? Row(
                              key: const ValueKey('banner-live'),
                              mainAxisSize: MainAxisSize.min,
                              children: [
                                const LiveDot(),
                                const SizedBox(width: 6),
                                Text(
                                  l10n.shopLiveNowBadge,
                                  style: TextStyle(
                                    fontSize: 12,
                                    fontWeight: FontWeight.w800,
                                    color: liveRed(context),
                                  ),
                                ),
                              ],
                            )
                          : Text(
                              live.startsSoon(DateTime.now())
                                  ? l10n.shopLiveStartingSoon
                                  : l10n.shopLiveBannerNext(
                                      whenLabel(live.startsAt),
                                    ),
                              key: const ValueKey('banner-next'),
                              style: TextStyle(
                                fontSize: 12,
                                fontWeight: FontWeight.w700,
                                color: p.textSecondary,
                              ),
                            ),
                    ),
                    const SizedBox(height: 4),
                    Semantics(
                      header: true,
                      child: Text(
                        heading,
                        maxLines: 1,
                        overflow: TextOverflow.ellipsis,
                        style: TextStyle(
                          fontSize: 16,
                          fontWeight: FontWeight.w800,
                          color: ink,
                        ),
                      ),
                    ),
                    const SizedBox(height: 2),
                    Text(
                      l10n.shopLiveBannerText,
                      maxLines: 2,
                      overflow: TextOverflow.ellipsis,
                      style: TextStyle(fontSize: 13, color: p.textSecondary),
                    ),
                  ],
                ),
              ),
              const SizedBox(width: 12),
              DecoratedBox(
                decoration: BoxDecoration(
                  color: p.text,
                  borderRadius: BorderRadius.circular(999),
                ),
                child: Padding(
                  padding: const EdgeInsets.symmetric(
                    horizontal: 16,
                    vertical: 9,
                  ),
                  child: Text(
                    on ? l10n.shopLiveBannerWatch : l10n.shopLiveBannerDetails,
                    style: TextStyle(
                      fontSize: 13,
                      fontWeight: FontWeight.w700,
                      color: p.surface,
                    ),
                  ),
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }
}
