import 'package:material_ui/material_ui.dart';
import 'package:flutter/services.dart';
import 'package:go_router/go_router.dart';

/// Bedo Pro's motion: one family of curves and lengths, so every move
/// feels like the same hand made it. Still for people who turn motion off.
abstract final class Motion {
  static const quick = Duration(milliseconds: 180);
  static const medium = Duration(milliseconds: 320);
  static const slow = Duration(milliseconds: 560);
  static const enter = Cubic(0.16, 1, 0.3, 1); // ease-out-expo: arrives, then settles
  static const exit = Cubic(0.7, 0, 0.84, 0);
  static const move = Cubic(0.65, 0, 0.35, 1);

  static bool reduced(BuildContext context) => MediaQuery.maybeDisableAnimationsOf(context) ?? false;

  static Duration of(BuildContext context, Duration d) => reduced(context) ? Duration.zero : d;
}

abstract final class Haptics {
  static void tap() => HapticFeedback.selectionClick();
  static void confirm() => HapticFeedback.lightImpact();
  static void success() => HapticFeedback.mediumImpact();
}

/// A page that rises into place over the one before, which steps back
/// (scales down a little and dims): a stack of cards, not a slide sideways.
CustomTransitionPage<void> risePage(GoRouterState state, Widget child) => CustomTransitionPage<void>(
  key: state.pageKey,
  child: child,
  transitionDuration: Motion.slow,
  reverseTransitionDuration: Motion.medium,
  transitionsBuilder: (context, animation, secondary, child) {
    if (Motion.reduced(context)) return child;
    final rise = CurvedAnimation(parent: animation, curve: Motion.enter, reverseCurve: Motion.exit);
    final back = CurvedAnimation(parent: secondary, curve: Motion.move);
    return AnimatedBuilder(
      animation: Listenable.merge([rise, back]),
      builder: (context, _) {
        final s = 1 - 0.05 * back.value;
        return Transform.scale(
          scale: s,
          child: ColorFiltered(
            colorFilter: ColorFilter.mode(Colors.black.withValues(alpha: 0.18 * back.value), BlendMode.srcATop),
            child: FractionalTranslation(
              translation: Offset(0, 0.06 * (1 - rise.value)),
              child: Opacity(opacity: rise.value.clamp(0, 1), child: child),
            ),
          ),
        );
      },
    );
  },
);

/// Tabs cross-fade with a small lift.
CustomTransitionPage<void> fadePage(GoRouterState state, Widget child) => CustomTransitionPage<void>(
  key: state.pageKey,
  child: child,
  transitionDuration: Motion.medium,
  transitionsBuilder: (context, animation, _, child) {
    if (Motion.reduced(context)) return child;
    final a = CurvedAnimation(parent: animation, curve: Motion.enter);
    return FadeTransition(
      opacity: a,
      child: SlideTransition(
        position: Tween(begin: const Offset(0, 0.015), end: Offset.zero).animate(a),
        child: child,
      ),
    );
  },
);

/// Children that arrive one after another as the screen opens.
class Stagger extends StatefulWidget {
  const Stagger({super.key, required this.index, required this.child, this.step = const Duration(milliseconds: 60)});
  final int index;
  final Widget child;
  final Duration step;

  @override
  State<Stagger> createState() => _StaggerState();
}

class _StaggerState extends State<Stagger> with SingleTickerProviderStateMixin {
  late final Duration _wait = widget.step * widget.index.clamp(0, 8);
  late final AnimationController _c = AnimationController(vsync: this, duration: _wait + Motion.slow)..forward();
  late final double _from = _wait.inMicroseconds / (_wait + Motion.slow).inMicroseconds;

  @override
  void dispose() {
    _c.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    if (Motion.reduced(context)) return widget.child;
    final a = CurvedAnimation(
      parent: _c,
      curve: Interval(_from, 1, curve: Motion.enter),
    );
    return AnimatedBuilder(
      animation: a,
      builder: (context, child) => Opacity(
        opacity: a.value,
        child: Transform.translate(offset: Offset(0, 18 * (1 - a.value)), child: child),
      ),
      child: widget.child,
    );
  }
}
