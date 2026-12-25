import 'dart:async';

import 'package:flutter/material.dart';

import '../../../../core/api/models/models.dart';
import '../../../../core/theme/palette.dart';

/// 129.11–129.20 What Studio's premium elements share in the app (their
/// canvas: platform/web/src/components/studio/premium/): their colours by
/// day and by night from the app's theme, and a reveal that runs once when
/// the element first shows on the screen (numbers counting up, bars
/// filling), still on phones set to reduce motion.
class PremiumTones {
  const PremiumTones._(this._palette, this._own, this.dark);

  /// 295.10 With [node], in the element's own colour where it has one: its
  /// words in it, its small print and its lines quieter (white steps on a
  /// dark tile, by day too).
  factory PremiumTones.of(
    BuildContext context, {
    required bool dark,
    StudioNode? node,
  }) => PremiumTones._(
    context.palette,
    parseHexColor(dark ? (node?.darkColor ?? node?.color) : node?.color),
    dark,
  );

  final AppPalette _palette;
  final Color? _own;
  final bool dark;

  Color get card => _palette.surface;
  Color get edge => _palette.border;
  Color get ink => _own ?? _palette.text;
  Color get muted => _own?.withValues(alpha: 0.7) ?? _palette.textSecondary;
  Color get track =>
      _own?.withValues(alpha: 0.14) ??
      (dark ? const Color(0x1FFFFFFF) : const Color(0x140E0D24));
  Color get gold => _palette.star;
  Color get brand => _palette.primary;
  Color get accent => _palette.accent;

  /// The same for what is written on [card]: the element's own colour only
  /// where it reads there (white meant for the dark page behind would be
  /// lost on a white card), else the app's.
  PremiumTones get onCard =>
      _readsOnCard ? this : PremiumTones._(_palette, null, dark);

  /// A round spot of the element (a step not reached yet): the card's
  /// colour, or a quiet shade of the element's own on a dark tile by day.
  Color get spot => _readsOnCard ? card : track;

  bool get _readsOnCard => contrastRatio(ink, card) >= 3;

  /// A soft, wide shadow under the cards by day; none by night.
  List<BoxShadow> get shadow => dark
      ? const []
      : const [
          BoxShadow(
            color: Color(0x140E0D24),
            blurRadius: 28,
            offset: Offset(0, 10),
          ),
        ];
}

/// A Studio font's weight (300 to 900), or null.
FontWeight? premiumWeight(int? weight) => switch (weight) {
  300 => FontWeight.w300,
  400 => FontWeight.w400,
  500 => FontWeight.w500,
  600 => FontWeight.w600,
  700 => FontWeight.w700,
  800 => FontWeight.w800,
  900 => FontWeight.w900,
  _ => null,
};

/// An entry's own colour, else [fallback].
Color colorOr(String? hex, Color fallback) => parseHexColor(hex) ?? fallback;

/// Runs [builder] with 0 until the element first shows on the screen, then
/// with a value going once to 1; at once 1 on phones that reduce motion.
class PremiumReveal extends StatefulWidget {
  const PremiumReveal({
    super.key,
    required this.builder,
    this.duration = const Duration(milliseconds: 1200),
  });

  final Widget Function(BuildContext context, double t) builder;
  final Duration duration;

  @override
  State<PremiumReveal> createState() => _PremiumRevealState();
}

class _PremiumRevealState extends State<PremiumReveal>
    with SingleTickerProviderStateMixin {
  late final AnimationController _run = AnimationController(
    vsync: this,
    duration: widget.duration,
  );
  ScrollPosition? _position;
  bool _started = false;

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    if (MediaQuery.disableAnimationsOf(context)) {
      _started = true;
      _run.value = 1;
      return;
    }
    if (_started) return;
    _position?.removeListener(_check);
    _position = Scrollable.maybeOf(context)?.position;
    _position?.addListener(_check);
    WidgetsBinding.instance.addPostFrameCallback((_) => _check());
  }

  /// Starts once some of it is inside the screen.
  void _check() {
    if (_started || !mounted) return;
    final box = context.findRenderObject();
    if (box is! RenderBox || !box.hasSize) return;
    final top = box.localToGlobal(Offset.zero).dy;
    final screen = MediaQuery.sizeOf(context).height;
    if (top < screen && top + box.size.height > 0) {
      _started = true;
      _position?.removeListener(_check);
      unawaited(_run.forward());
    }
  }

  @override
  void dispose() {
    _position?.removeListener(_check);
    _run.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) => AnimatedBuilder(
    animation: _run,
    builder: (context, _) =>
        widget.builder(context, Curves.easeOutCubic.transform(_run.value)),
  );
}
