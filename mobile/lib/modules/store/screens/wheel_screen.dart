import 'dart:math' as math;

import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';

import '../../../core/api/api_exception.dart';
import '../../../core/api/models/models.dart';
import '../../../core/format/dates.dart';
import '../../../core/l10n/l10n.dart';
import '../../../core/providers.dart';
import '../../../core/routing/app_router.dart' show openLocation;
import '../../../core/routing/paths.dart';
import '../../../core/theme/app_icons.dart';
import '../../../core/theme/palette.dart';
import '../../../core/widgets/buttons.dart';
import '../../../core/widgets/common.dart';
import '../../shared/account/account_scaffold.dart';
import '../data/store_providers.dart';
import '../data/wheel.dart';
import '../widgets/wheel_widgets.dart';

/// 289.15 The shop's spin wheel: its slices, Spin for a signed-in customer
/// whose turn it is, then the wheel eases to the slice the server chose and
/// shows the prize with its code, to copy or to use in the cart. A customer
/// who can't spin yet sees when they can, and their latest code.
class WheelScreen extends ConsumerStatefulWidget {
  const WheelScreen({super.key});

  /// How long the wheel turns, and how many whole turns before it stops.
  static const spinTime = Duration(milliseconds: 4600);
  static const turns = 6;

  /// The turn that stops slice [index] of [count] under the pointer, from
  /// [from], clockwise: whole [turns] and the rest. [offset] (a share of a
  /// slice, −0.5 to 0.5) stops it off the slice's very middle.
  static double stopAt(
    int index,
    int count, {
    required double from,
    double offset = 0,
    int turns = WheelScreen.turns,
  }) {
    final step = 2 * math.pi / count;
    final target = -((index + 0.5 + offset) * step);
    final rest = (target - from) % (2 * math.pi);
    return from + turns * 2 * math.pi + rest;
  }

  /// The slice under the pointer at [turn].
  static int sliceAt(double turn, int count) {
    final step = 2 * math.pi / count;
    final at = (-turn) % (2 * math.pi);
    return (at / step).floor() % count;
  }

  @override
  ConsumerState<WheelScreen> createState() => _WheelScreenState();
}

class _WheelScreenState extends ConsumerState<WheelScreen>
    with SingleTickerProviderStateMixin {
  late final AnimationController _motion = AnimationController(
    vsync: this,
    duration: WheelScreen.spinTime,
  );

  /// Quick to start, a long glide to a stop.
  static const _ease = Cubic(0.15, 0.85, 0.25, 1);
  final _turn = ValueNotifier<double>(0);
  final _random = math.Random();
  double _from = 0;
  double _to = 0;
  bool _busy = false;

  /// The spin of this visit, shown once the wheel stops.
  WheelSpin? _won;

  @override
  void initState() {
    super.initState();
    _motion.addListener(() {
      _turn.value = _from + (_to - _from) * _ease.transform(_motion.value);
    });
  }

  @override
  void dispose() {
    _motion.dispose();
    _turn.dispose();
    super.dispose();
  }

  Future<void> _spin(StoreWheel wheel) async {
    if (_busy) return;
    setState(() {
      _busy = true;
      _won = null;
    });
    final WheelSpin spin;
    try {
      spin = await ref.read(yallappApiProvider).spinStoreWheel();
    } on Object catch (error) {
      if (!mounted) return;
      setState(() => _busy = false);
      showMessage(context, friendlyError(error));
      ref.invalidate(storeWheelProvider);
      return;
    }
    if (!mounted) return;
    final count = wheel.slices.length;
    _from = _turn.value % (2 * math.pi);
    _to = WheelScreen.stopAt(
      spin.sliceIndex.clamp(0, count - 1),
      count,
      from: _from,
      // Somewhere in the slice, not always its very middle.
      offset: (_random.nextDouble() - 0.5) * 0.6,
    );
    if (MediaQuery.disableAnimationsOf(context)) {
      _turn.value = _to;
    } else {
      await _motion.forward(from: 0);
    }
    if (!mounted) return;
    setState(() {
      _busy = false;
      _won = spin;
    });
    ref.invalidate(storeWheelProvider);
    // A small tap as it stops; a device without one says nothing.
    HapticFeedback.mediumImpact().ignore();
  }

  void _signIn() => context.push(
    Uri(path: Paths.signIn, queryParameters: {'from': Paths.wheel}).toString(),
  );

  @override
  Widget build(BuildContext context) {
    final l10n = context.l10n;
    final async = ref.watch(storeWheelProvider);
    final wheel = async.value;
    final Widget child;
    if (wheel == null && async.hasError) {
      final error = unwrapError(async.error!);
      // A shop without a wheel (and an older server): it isn't spinning.
      child = error is ApiException && error.statusCode == 404
          ? _closed(context)
          : ErrorView(
              error: async.error!,
              onRetry: () => ref.invalidate(storeWheelProvider),
            );
    } else if (wheel == null) {
      child = SkeletonDetail(label: l10n.wheelTitle);
    } else if (!wheel.open && !_busy && _won == null) {
      child = _closed(context);
    } else {
      child = _body(context, wheel);
    }
    return AccountScaffold(title: l10n.wheelTitle, child: child);
  }

  Widget _closed(BuildContext context) => SizedBox(
    height: 420,
    child: MessageView(
      key: const ValueKey('wheel-closed'),
      icon: AppIcons.gift,
      title: context.l10n.wheelClosedTitle,
      message: context.l10n.wheelClosedMessage,
    ),
  );

  Widget _body(BuildContext context, StoreWheel wheel) {
    final p = context.palette;
    final l10n = context.l10n;
    final rule = switch (wheel.frequency) {
      WheelFrequency.once => l10n.wheelRuleOnce,
      WheelFrequency.week => l10n.wheelRuleWeek,
      _ => l10n.wheelRuleDay,
    };
    final latest = wheel.lastSpin;
    // This visit's prize; else the latest code, while it still works.
    final shown =
        _won ??
        (latest != null && latest.won && !latest.expired(DateTime.now())
            ? latest
            : null);
    final faces = wheelFaces(wheel);
    return Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: [
        Text(
          rule,
          key: const ValueKey('wheel-rule'),
          textAlign: TextAlign.center,
          style: TextStyle(fontSize: 14, height: 1.4, color: p.textSecondary),
        ),
        const SizedBox(height: 20),
        Center(
          child: ConstrainedBox(
            constraints: const BoxConstraints(maxWidth: 340),
            child: AspectRatio(
              aspectRatio: 1,
              child: Semantics(
                image: true,
                label: l10n.wheelSemantics(
                  [for (final f in faces) f.label].join(', '),
                ),
                child: ExcludeSemantics(
                  child: RepaintBoundary(
                    child: CustomPaint(
                      key: const ValueKey('wheel'),
                      painter: WheelPainter(
                        faces: faces,
                        colors: WheelColors.of(p),
                        textDirection: Directionality.of(context),
                        turn: _turn,
                      ),
                    ),
                  ),
                ),
              ),
            ),
          ),
        ),
        const SizedBox(height: 24),
        if (_busy)
          PrimaryButton(
            key: const ValueKey('wheel-spin'),
            label: l10n.wheelSpin,
            onPressed: null,
            loading: true,
          )
        else if (!wheel.signedIn)
          PrimaryButton(
            key: const ValueKey('wheel-sign-in'),
            label: l10n.wheelSignIn,
            icon: AppIcons.account,
            onPressed: _signIn,
          )
        else if (wheel.canSpin && wheel.open)
          PrimaryButton(
            key: const ValueKey('wheel-spin'),
            label: l10n.wheelSpin,
            onPressed: () => _spin(wheel),
          )
        else
          Text(
            wheel.nextSpinAt != null
                ? l10n.wheelNextSpin(whenLabel(wheel.nextSpinAt!))
                : l10n.wheelNoMoreSpins,
            key: const ValueKey('wheel-next'),
            textAlign: TextAlign.center,
            style: TextStyle(
              fontSize: 15,
              fontWeight: FontWeight.w600,
              color: p.textSecondary,
            ),
          ),
        if (shown != null && !_busy) ...[
          const SizedBox(height: 20),
          _PrizeCard(spin: shown, latest: _won == null),
        ],
        SizedBox(height: endRoom(context, 8)),
      ],
    );
  }
}

/// The prize and its code (copy, use in the cart), or no prize this time.
class _PrizeCard extends ConsumerWidget {
  const _PrizeCard({required this.spin, required this.latest});

  final WheelSpin spin;

  /// The latest code shown again on a later visit.
  final bool latest;

  String? _what(BuildContext context) {
    final l10n = context.l10n;
    final prize = spin.prize;
    return switch (prize.kind) {
      WheelPrizeKind.percent when prize.percentOff != null =>
        l10n.wheelPercentOff(prize.percentOff!),
      WheelPrizeKind.amount when prize.amountOff != null => l10n.wheelAmountOff(
        prize.amountOff!,
      ),
      _ => null,
    };
  }

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final p = context.palette;
    final l10n = context.l10n;
    if (!spin.won) {
      return AppCard(
        key: const ValueKey('wheel-no-prize'),
        padding: const EdgeInsets.all(18),
        child: Column(
          children: [
            Text(
              l10n.wheelNoPrizeTitle,
              textAlign: TextAlign.center,
              style: TextStyle(
                fontSize: 18,
                fontWeight: FontWeight.w800,
                color: p.text,
              ),
            ),
            const SizedBox(height: 4),
            Text(
              l10n.wheelNoPrizeMessage,
              textAlign: TextAlign.center,
              style: TextStyle(fontSize: 14, color: p.textSecondary),
            ),
          ],
        ),
      );
    }
    final code = spin.code!;
    final what = _what(context);
    final expired = spin.expired(DateTime.now());
    return AppCard(
      key: const ValueKey('wheel-prize'),
      padding: const EdgeInsets.all(18),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          if (latest)
            Padding(
              padding: const EdgeInsets.only(bottom: 6),
              child: Text(
                l10n.wheelLastPrize,
                style: TextStyle(
                  fontSize: 13,
                  fontWeight: FontWeight.w600,
                  color: p.textSecondary,
                ),
              ),
            ),
          Semantics(
            liveRegion: !latest,
            child: Text(
              l10n.wheelWon(spin.label),
              key: const ValueKey('wheel-won'),
              style: TextStyle(
                fontSize: 20,
                fontWeight: FontWeight.w800,
                color: p.text,
              ),
            ),
          ),
          if (what != null) ...[
            const SizedBox(height: 4),
            Text(what, style: TextStyle(fontSize: 15, color: p.textBody)),
          ],
          if (spin.prize.minOrder != null)
            Text(
              l10n.wheelMinOrder(spin.prize.minOrder!),
              style: TextStyle(fontSize: 14, color: p.textSecondary),
            ),
          const SizedBox(height: 14),
          Text(
            l10n.wheelYourCode,
            style: TextStyle(
              fontSize: 13,
              fontWeight: FontWeight.w600,
              color: p.textSecondary,
            ),
          ),
          const SizedBox(height: 6),
          DecoratedBox(
            decoration: BoxDecoration(
              color: p.surfaceMuted,
              borderRadius: BorderRadius.circular(12),
              border: Border.all(color: p.border),
            ),
            child: Padding(
              padding: const EdgeInsetsDirectional.fromSTEB(16, 6, 6, 6),
              child: Row(
                children: [
                  Expanded(
                    child: SelectableText(
                      code,
                      key: const ValueKey('wheel-code'),
                      // A code reads left to right in every language.
                      textDirection: TextDirection.ltr,
                      style: TextStyle(
                        fontSize: 18,
                        fontWeight: FontWeight.w800,
                        letterSpacing: 1.2,
                        color: p.text,
                        fontFeatures: const [FontFeature.tabularFigures()],
                      ),
                    ),
                  ),
                  TextButton.icon(
                    key: const ValueKey('wheel-copy'),
                    onPressed: () async {
                      await Clipboard.setData(ClipboardData(text: code));
                      if (!context.mounted) return;
                      showMessage(context, l10n.wheelCopied);
                    },
                    icon: const AppIcon(AppIcons.copy, size: 18),
                    label: Text(l10n.wheelCopy),
                  ),
                ],
              ),
            ),
          ),
          const SizedBox(height: 8),
          Text(
            expired
                ? l10n.wheelCodeExpired
                : spin.expiresAt != null
                ? l10n.wheelCodeUntil(shortDate(spin.expiresAt!))
                : '',
            style: TextStyle(
              fontSize: 13,
              color: expired ? p.danger : p.textSecondary,
            ),
          ),
          if (!expired) ...[
            const SizedBox(height: 14),
            PrimaryButton(
              key: const ValueKey('wheel-use'),
              label: l10n.wheelUseInCart,
              icon: AppIcons.cart,
              onPressed: () {
                ref.read(cartCouponProvider.notifier).set(code);
                openLocation(context, Paths.cart);
              },
            ),
          ],
        ],
      ),
    );
  }
}
